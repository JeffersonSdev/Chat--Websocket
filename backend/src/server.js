const { WebSocketServer } = require("ws");
const dotenv = require("dotenv");
dotenv.config();

const wss = new WebSocketServer({ port: process.env.PORT || 8080 });
let users = [];

wss.on('connection', (ws) => { // abrindo conexao com o servidor
    ws.on('error', console.error); // caso de erro

    ws.on('message', (data) => { // sempre que alguem enviar msg pro servidor 
        const typeMessage = JSON.parse(data).type

        if (typeMessage == 'messageUser') {
            wss.clients.forEach((client) => client.send(data.toString()))
        } else if (typeMessage == 'messageLogin') {
            const userData = JSON.parse(data);

            users.push({
                userId: userData.userId,
                userName: userData.userName,
                type: typeMessage
            })

            wss.clients.forEach((client) => client.send(JSON.stringify(users)))
        } else if (typeMessage == 'messageLogon') {
            const userData = JSON.parse(data);
            const userIdToRemove = userData.userId;

            users = users.filter(user => user.userId !== userIdToRemove); // retirando do array de users
            wss.clients.forEach((client) => client.send(JSON.stringify(users))) // enviando array atualizado
        }
        // wss.clients() => todos os clientes que estao conectados no servidor
        // estou percorrendo cada cliente e enviando a mensagem que o servidor recebeu
    });
    // console.log(wss.clients.lenght)
    // console.log('Client Connected!');
})
