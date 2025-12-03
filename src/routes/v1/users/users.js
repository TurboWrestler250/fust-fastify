// import { nanoid } from "nanoid";
import S from 'fluent-json-schema';

export default async function mapUsers(app) {
const usersSchema = {
    response: {
        200: S.array().items(S.object()
            .prop('CustomerID', S.string().required())
            .prop('CustomerName', S.string().required())
            .prop('ContactName', S.string().required())
            .prop('Address', S.string().required())
            .prop('City', S.string().required())
            .prop('PostalCode', S.string().required())
            .prop('Country', S.string().required())
        )
    }
}

const getDetailSchema = {
    params: S.object().prop('id', S.string())
}

app.get('/', {schema: usersSchema}, async (req, res) => {
    const [users] = await app.mysql.query('SELECT * FROM customers');
    // console.log(typeof(users), users);
    return users;
});

app.get('/last', {schema: getDetailSchema}, async (req, res) => {
    const [users] = await app.mysql.query('SELECT * FROM customers ORDER BY CustomerID DESC LIMIT 1');
    // console.log(typeof(users), users);
    return users[0];
});

app.get('/:id', {schema: getDetailSchema}, async (req, res) => {
    const [users] = await app.mysql.query('SELECT * FROM customers WHERE CustomerID=?', [req.params.id]);
    // console.log(typeof(users), users);
    if(users.length === 0) {
        res.code(404);
        return {error: 'not found'};
    }
    return users[0];
});

const postSchema = {
        body: S.object()
        .additionalProperties(false)
        .prop('CustomerName', S.string().required())
        .prop('ContactName', S.string().required())
        .prop('Address', S.string().required())
        .prop('City', S.string().required())
        .prop('PostalCode', S.string().required())
        .prop('Country', S.string().required())
    };

app.post('/', {schema: postSchema}, async (req, res) => {
    const { CustomerName, ContactName, Address, City, PostalCode, Country } = req.body;

    try {
        const result = await app.mysql.query(
            'INSERT INTO customers (CustomerName, ContactName, Address, City, PostalCode, Country) VALUES (?, ?, ?, ?, ?, ?)',
            [CustomerName, ContactName, Address, City, PostalCode, Country]
        );
        
        // Recupera il record appena inserito
        const [newCustomer] = await app.mysql.query(
            'SELECT * FROM customers WHERE CustomerID = ?',
            [result.insertId]
        );
        
        res.code(201);
        return newCustomer[0];
    } catch (error) {
        res.code(400);
        return { error: error.message };
    }
});

// app.post('/', {schema: postSchema}, async (req, res) => {
//     const created = {...req.body, /*id: nanoid()*/};
//     app.users.push(created);
//     const [users] = await app.mysql.query('INSERT INTO customers (CustomerName, ContactName, Address, City, PostalCode, Country) VALUES (CustomerName, ContactName, Address, City, PostalCode, Country)');
//     await app.mysql.query('SELECT * FROM `items` WHERE `id`= LAST_INSERT_ID');
//     console.log(...req.body);
//     console.log(typeof(created), created);
//     console.log(typeof(users), users);
//     return users;
// });
}