const { createStubServer } = require('./index');

createStubServer(Number(process.env.E2E_STUB_PORT) || 9001)
  .start()
  .catch(error => {
    console.error(error);
    process.exit(1);
  });
