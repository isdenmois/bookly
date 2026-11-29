-- id/c/u are server-assigned (id is the record key, c/u live in dedicated
-- columns). Older imports could have stored copies of them inside the
-- payload object; strip those so pull can splice the jsonb bytes into the
-- response verbatim instead of decoding every record.
UPDATE records
SET data = data - 'id' - 'c' - 'u'
WHERE data ? 'id' OR data ? 'c' OR data ? 'u';
