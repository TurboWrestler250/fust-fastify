import fastify from "fastify";
import fastifyAutoload from "@fastify/autoload";
import fastifyMysql from '@fastify/mysql';
import {setTimeout} from 'node:timers/promises';
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const app = fastify({
    logger: false
});

app.register(fastifyMysql, {
  connectionString: 'mysql://root@localhost/w3schools',
  promise: true
});

app.decorate('users', []);

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

await app.register(fastifyAutoload, {
    dir: join(__dirname, 'routes')
});


app.get('/', async (req, res) => {
    await setTimeout(4000);
    return {message: 'pippo'};
});






await app.listen({
    port: 3400,
    // host: '0.0.0.0'
});