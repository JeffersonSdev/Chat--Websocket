// login elements
const login = document.querySelector('.login');
const loginForm = login.querySelector('.login__form');
const loginInput = login.querySelector('.login__input');


// chat elements
const chat = document.querySelector('.chat');
const chatForm = chat.querySelector('.chat__form');
const chatInput = chat.querySelector('.chat__input');
const chatMessages = chat.querySelector('.chat__messages');
const chatUsers = chat.querySelector('.chat__users');

const colors = [
    "cadetblue",
    "darkgoldenrod",
    "cornflowerblue",
    "darkkhaki",
    "hotpink",
    "gold"
]

const user = { id: "", name: "", color: "" }

let websocket

// criação do bloco das mensagens do sistema
const createSystemMessage = (data) => {
    const userName = data.userName;
    const typeMessage = data.type;

    if (typeMessage == 'messageLogin') {
        //  <span class="message--system">
        //     Olá,<span class="message--user--system">Jefferson!</span>
        //     Seja bem-vindo(a) ao chat<i data-lucide="message-circle-heart" style="height: 0.9rem; color: #ff7f94;"></i>
        // </span>

        const span = document.createElement('span')
        span.classList.add('message--system')

        const spanUser = document.createElement('span')
        spanUser.classList.add('message--user--system')
        spanUser.innerHTML = userName;

        const icon = document.createElement('i')
        icon.setAttribute('data-lucide', 'message-circle-heart')
        icon.style.height = '0.9rem'
        icon.style.color = '#ff7f94'

        span.append('Olá, ');
        span.appendChild(spanUser)
        span.append('! Seja bem-vindo(a) ao chat ');
        span.appendChild(icon);

        chatMessages.appendChild(span)

        lucide.createIcons();
    } else if (typeMessage == 'messageLogon') {
        // <span class="message--system">
        //  <span class="message--user--system">Jefferson</span>
        //  saiu do chat <i data-lucide="log-out" style="height: 0.8rem; color: #ff4343;"></i>
        // </span>

        const span = document.createElement('span')
        span.classList.add('message--system')

        const spanUser = document.createElement('span')
        spanUser.classList.add('message--user--system')
        spanUser.innerHTML = userName;

        const icon = document.createElement('i')
        icon.setAttribute('data-lucide', 'log-out')
        icon.style.height = '0.9rem'
        icon.style.color = '#ff7f94'

        span.appendChild(spanUser)
        span.append(' saiu do chat');
        span.appendChild(icon);

        chatMessages.appendChild(span)

        lucide.createIcons();
    }

}

// criação do bloco das mensagens próprias
const createMessageSelfElement = (content) => {
    // <div class="message--self">Hello world</div>
    const div = document.createElement('div')
    div.classList.add('message--self')
    div.innerHTML = content

    return div
}

// criação do bloco das mensagens de terceiros
const createMessageOtherElement = (content, sender, senderColor) => {
    // <div class="message--other">
    // <span class="message--sender">Jefferson</span>
    // Oi, pessoal!
    // </div>
    const div = document.createElement('div')
    const span = document.createElement('span')

    div.classList.add('message--other')
    span.classList.add('message--sender')
    span.style.color = senderColor

    div.appendChild(span)

    span.innerHTML = sender
    div.innerHTML += content


    return div
}

// função para pegar uma cor aleatória
const getRandomColor = () => {
    const randomIndex = Math.floor(Math.random() * colors.length);
    return colors[randomIndex];
}

// função para fazer scroll na tela
const scrollScreen = () => {
    window.scrollTo({
        top: document.body.scrollHeight,
        behavior: "smooth"
    })
}

// função para processar mensagem
// recebe os dados do usuário e verifica se é dele mesmo ou de terceiros
const processMessage = (data) => {
    const { userId, userName, userColor, content, type } = JSON.parse(data)
    const message = userId == user.id ? createMessageSelfElement(content) : createMessageOtherElement(content, userName, userColor)
    chatMessages.appendChild(message)
    scrollScreen()
}

const processLogin = ({ data }) => {
    const userData = JSON.parse(data)

    let type
    if (Array.isArray(userData)) {
        type = 'messageLogin'
    } else {
        type = 'messageUser'
    }

    if (type == 'messageLogin') {
        let usersList = [];

        userData.forEach((u) => {
            if (user.id != u.userId) {
                usersList.push(u.userName);
            }
        })

        const content = usersList.join(', ')
        chatUsers.innerHTML = userData.length > 1 ? 'Você, ' + content : 'Você' + content;
    } else if (type == 'messageUser') {
        processMessage(data)
    }
}

// função para fazer login
// cria os dados do usuário / mostra o chat / instancia a conexão com o servidor
const handleLogin = (event) => {
    event.preventDefault();

    user.id = crypto.randomUUID();
    user.name = loginInput.value;
    user.color = getRandomColor();

    login.style.display = "none"
    chat.style.display = "flex"

    websocket = new WebSocket("ws://localhost:8080") // instanciando conexao com meu server

    websocket.onopen = () => { // quando a conexão estiver aberta
        const message = {
            userId: user.id,
            userName: user.name,
            type: 'messageLogin'
        }
        websocket.send(JSON.stringify(message));

        createSystemMessage(message);
    }

    // onmessage = quando o servidor envia uma msg
    websocket.onmessage = processLogin
}


const logon = () => {
    const message = {
        userId: user.id,
        userName: user.name,
        type: 'messageLogon'
    }

    websocket.send(JSON.stringify(message))
    // createSystemMessage(message)
}
window.addEventListener("beforeunload", logon);


// função que envia a mensagem 
// envia um objeto com os dados do usuário que enviou a mensagem
const sendMessage = (event) => {
    event.preventDefault();

    const message = {
        userId: user.id,
        userName: user.name,
        userColor: user.color,
        content: chatInput.value,
        type: 'messageUser'
    }

    websocket.send(JSON.stringify(message))

    chatInput.value = ""
}

// login.style.display = "none"
// chat.style.display = "flex"

loginForm.addEventListener('submit', handleLogin)
chatForm.addEventListener('submit', sendMessage)
lucide.createIcons();