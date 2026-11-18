package api

import (
	"fmt"
	"net/http"
	"net/http/httputil"
	"net/url"
	"strings"
)

// NewLivelibProxy mirrors dist/api/livelib.js: forwards /api/livelib/* to
// LL_HOST/apiapp/v2.0/* with the LL_UA user agent, passing through only the
// cookie/accept/content-type/connection headers and the upstream status.
func NewLivelibProxy(host, userAgent string) (http.Handler, error) {
	target, err := url.Parse(host)
	if err != nil {
		return nil, fmt.Errorf("parse LL_HOST: %w", err)
	}

	proxy := httputil.NewSingleHostReverseProxy(target)
	director := proxy.Director

	proxy.Director = func(req *http.Request) {
		suffix := strings.TrimPrefix(req.URL.Path, "/api/livelib")

		director(req)

		req.URL.Path = "/apiapp/v2.0" + suffix
		req.Host = target.Host

		filtered := http.Header{}
		for _, name := range []string{"Cookie", "Accept", "Content-Type", "Connection"} {
			if values := req.Header.Values(name); len(values) > 0 {
				filtered[name] = values
			}
		}
		req.Header = filtered
		req.Header.Set("User-Agent", userAgent)
	}

	proxy.ErrorHandler = func(w http.ResponseWriter, r *http.Request, err error) {
		http.Error(w, err.Error(), http.StatusInternalServerError)
	}

	return proxy, nil
}
