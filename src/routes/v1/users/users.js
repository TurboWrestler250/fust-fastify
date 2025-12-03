import { nanoid } from "nanoid";
import S from 'fluent-json-schema';



export default async function mapUsers(app) {
    const usersSchema = {
    response: {
        200: S.array().items(S.object()
        .prop('id', S.string())
        .prop('firstname', S.string())
    )
    }
}

app.get('/', {schema: usersSchema}, async (req, res) => {
    return app.users;
});

const getDetailSchema = {
    params: S.object().prop('id', S.string())
}


app.get('/:id', {schema: getDetailSchema}, async (req, res) => {
    const id = req.params.id;
    const tmp = app.users.find(x => x.id === id);
    if(tmp === undefined) {
        res.code(404);
        return {error: 'not found'};
    }

    return tmp;
});

const postSchema = {
       body: S.object()
        .additionalProperties(false)
       .prop('firstname', S.string().required())
       .prop('lastname', S.string().required())
       .prop('age', S.number().required())

    };


app.post('/', {schema: postSchema}, async (req, res) => {
    const created = {...req.body, id: nanoid()};
    app.users.push(created);
    return created;
});
}