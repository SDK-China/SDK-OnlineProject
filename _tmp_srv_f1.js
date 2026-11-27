
require('./lib/env');
const express = require('express');
const path = require('path');
const app = express();
app.use('/lib', express.static(path.join(__dirname, 'lib')));
app.use('/FactoryEntry/assets', express.static(path.join(__dirname, 'src/FactoryEntry/view')));
app.use('/FactoryEntry/Builder', express.static(path.join(__dirname, 'src/FactoryEntry/view/builder')));
app.use('/FactoryEntry/Builder', require('./src/FactoryEntry/routes/PersonConfigBuilder'));
app.listen(18157, () => console.log('READY'));
