
require('./lib/env');
const express = require('express');
const app = express();
app.use('/FactoryEntry/Builder', require('./src/FactoryEntry/routes/PersonConfigBuilder'));
app.listen(18153, () => console.log('READY'));
