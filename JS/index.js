//Seletores
const toDoInput = document.querySelector(".todo-input");
const button = document.querySelector(".todo-btn");
const toDoList = document.querySelector(".todo-list");
const lightTheme = document.querySelector(".light-theme");
const darkTheme = document.querySelector(".darker-theme");
const mainHeader = document.querySelector(".main-header");

//Event listeners
button.addEventListener("click", addToDo);
toDoList.addEventListener("click", excluirConcluir);
toDoList.addEventListener("click", editarTodo);
document.addEventListener("DOMContentLoaded", pegaTodo);
lightTheme.addEventListener("click", () => trocaTema("light"));
darkTheme.addEventListener("click", () => trocaTema("darker"));

//Verifica se um tema foi definido anteriormente e o aplica( ou aplica o padrão se n for encontrado)
let temaSalvo = localStorage.getItem("temaSalvo");
temaSalvo === null
  ? trocaTema("light")
  : trocaTema(localStorage.getItem("temaSalvo"));

//Limpa dados antigos(temporariamente)
// Isso resolve o problema de 'undefined' causado por conflito de formato no Local Storage.
const todosCorrompidos = localStorage.getItem("todos");

if (
  todosCorrompidos &&
  todosCorrompidos.length > 2 &&
  !todosCorrompidos.includes("text")
) {
  console.warn(
    "Local Storage com formato antigo ou corrompido detectado. Limpando..."
  );
  localStorage.removeItem("todos");
}

//Funções
function addToDo(event) {
  //Impede o envio e o recarregamento do formulário
  event.preventDefault();

  const currentTema = localStorage.getItem("temaSalvo") || "light";
  const todoText = toDoInput.value.trim();
  if (todoText === "") {
    alert("Você deve escrever algo!");
    return;
  }

  //Tod0 div
  const toDoDiv = document.createElement("div");
  toDoDiv.classList.add("todo", `${currentTema}-todo`);

  //Create LI
  const novoTodo = document.createElement("li");
  novoTodo.innerText = todoText;
  novoTodo.classList.add("todo-item");
  toDoDiv.appendChild(novoTodo); //Add a li a div

  //Adiciona no localStorage
  salveLocal(todoText);

  //Botão Concluir
  const concluirBtn = document.createElement("button");
  concluirBtn.innerHTML = '<i class="fas fa-check"></i>';
  concluirBtn.classList.add("concluir-btn", `${currentTema}-button`);
  toDoDiv.appendChild(concluirBtn);

  //Botão Editar
  const editarBtn = document.createElement("button");
  editarBtn.innerHTML = '<i class="fas fa-edit"></i>';
  editarBtn.classList.add("editar-btn", `${currentTema}-button`);
  toDoDiv.appendChild(editarBtn);

  //Botão Deletar
  const deletar = document.createElement("button");
  deletar.innerHTML = '<i class="fas fa-trash"></i>';
  deletar.classList.add("deletar-btn", `${currentTema}-button`);
  toDoDiv.appendChild(deletar);

  //Juntar á lista
  toDoList.appendChild(toDoDiv);

  //Limpar input
  toDoInput.value = "";
}

function excluirConcluir(event) {
  const item = event.target;
  const todoDiv = item.closest(".todo");
  //Delete
  if (item.classList && item.classList.contains("deletar-btn")) {
    if (!todoDiv) return;

    //Animação e deleção anexadas à todoDiv
    todoDiv.classList.add("fall");
    removeLocalTodos(todoDiv);
    todoDiv.addEventListener("transitionend", function () {
      //Essa linha é executada somente quando a animação CSS termina
      todoDiv.remove();
    });
    return;
  }

  //Toggle de conclusão via radio
  if (item.classList && item.classList.contains("concluir-btn")) {
    const card = item.closest(".todo");
    //Toggle da classe 'completo'
    card.classList.toggle("completo");

    //Persiste o estado no Local Storage
    atualizaLocalCompleto(card);
  }
}

function editarTodo(event) {
  const item = event.target;

  const editButton = item.closest(".editar-btn");

  if (editButton) {
    const todoDiv = editButton.closest(".todo");
    const currentElement = todoDiv.children[0];

    const isInput = currentElement.tagName === "INPUT";
    const currentTema = localStorage.getItem("temaSalvo") || "light";

    const textoAntigo = isInput
      ? currentElement.dataset.textoAntigo //Pega o texto antigo guardado no input
      : currentElement.innerText; // Se for li, pega o texto atual para guardar como 'antigo'

    if (isInput) {
      //Modo Salvar
      const novoTexto = currentElement.value.trim();
      if (novoTexto === "") {
        alert("A tarefa não pode ficar vazia!");
        return;
      }

      const novaLi = document.createElement("li");
      novaLi.classList.add("todo-item");
      novaLi.innerText = novoTexto;

      todoDiv.replaceChild(novaLi, currentElement);

      //Usa editButton aqui
      editButton.innerHTML = '<i class="fas fa-edit"></i>';

      atualizaLocalText(textoAntigo, novoTexto);
    } else {
      //Modo Editar
      const inputField = document.createElement("input");
      inputField.type = "text";
      inputField.value = currentElement.innerText;
      inputField.classList.add("todo-item", `${currentTema}-input`);

      // Usa 'oldText' para consistência
      inputField.dataset.textoAntigo = currentElement.innerText;

      todoDiv.replaceChild(inputField, currentElement);

      // Usa editButton aqui
      editButton.innerHTML = '<i class="fas fa-save"></i>';
      inputField.focus();
    }
  }
}

//Salvando no localStorage
function salveLocal(todoText) {
  let todos;
  todos =
    localStorage.getItem("todos") === null
      ? []
      : JSON.parse(localStorage.getItem("todos"));

  todos.push({
    text: todoText,
    completo: false,
  });
  localStorage.setItem("todos", JSON.stringify(todos));
}

function pegaTodo() {
  //verifica se os itens estão la
  let todos;
  todos =
    localStorage.getItem("todos") === null
      ? []
      : JSON.parse(localStorage.getItem("todos"));

  todos.forEach(function (todo) {
    const toDoDiv = document.createElement("div");
    toDoDiv.classList.add("todo", `${temaSalvo}-todo`);

    // Restaura a classe 'completo'
    if (todo.completo) {
      toDoDiv.classList.add("completo");
    }

    const novoToDo = document.createElement("li");
    novoToDo.innerText = todo.text; // Pega o texto do objeto
    novoToDo.classList.add("todo-item");
    toDoDiv.appendChild(novoToDo); // Adiciona o LI

    //Botão Concluir
    const concluirBtn = document.createElement("button");
    concluirBtn.innerHTML = '<i class="fas fa-check"></i>';
    concluirBtn.classList.add("concluir-btn", `${temaSalvo}-button`);
    toDoDiv.appendChild(concluirBtn);

    //Botão Editar
    const editarBtn = document.createElement("button");
    editarBtn.innerHTML = '<i class="fas fa-edit"></i>';
    editarBtn.classList.add("editar-btn", `${temaSalvo}-button`);
    toDoDiv.appendChild(editarBtn);

    //Botão Deletar
    const deletar = document.createElement("button");
    deletar.innerHTML = '<i class="fas fa-trash"></i>';
    deletar.classList.add("deletar-btn", `${temaSalvo}-button`);
    toDoDiv.appendChild(deletar);

    //Juntar á lista
    toDoList.appendChild(toDoDiv);
  });
}

function atualizaLocalCompleto(todoElement) {
  let todos = JSON.parse(localStorage.getItem("todos"));
  const todoText = todoElement.children[0].innerText;

  for (let i = 0; i < todos.length; i++) {
    if (todos[i].text === todoText) {
      todos[i].completo = todoElement.classList.contains("completo");
      break;
    }
  }
  localStorage.setItem("todos", JSON.stringify(todos));
}

function atualizaLocalText(textoAntigo, novoTexto) {
  let todos = JSON.parse(localStorage.getItem("todos"));

  for (let i = 0; i < todos.length; i++) {
    if (todos[i].text === textoAntigo) {
      todos[i].text = novoTexto;
      break;
    }
  }
  localStorage.setItem("todos", JSON.stringify(todos));
}

function removeLocalTodos(todoElement) {
  let todos;

  todos =
    localStorage.getItem("todos") === null
      ? []
      : JSON.parse(localStorage.getItem("todos"));

  const todoText = todoElement.children[0].innerText;
  const todosFiltrados = todos.filter((t) => t.text !== todoText);

  localStorage.setItem("todos", JSON.stringify(todosFiltrados));
}

//Altera função de tema

function trocaTema(color) {
  localStorage.setItem("temaSalvo", color);

  const temaAtual = color;
  const temaOposto = color === "light" ? "darker" : "light";
  //Aplica o tema no body
  document.body.className = temaAtual;

  //Aplica o tema ao Header
  mainHeader.classList.add(`${temaAtual}-header`);
  mainHeader.classList.remove(`${temaOposto}-header`);

  //Aplica o tema ao Título
  const title = document.getElementById("title");
  title.classList.toggle("darker-title", temaAtual === "darker");

  document.querySelector(
    ".todo-input"
  ).className = `todo-input ${temaAtual}-input`;

  //Altera a cor da tarefa (limpando a classe oposta)
  document.querySelectorAll(".todo").forEach((todo) => {
    // Remove a classe de tema oposta
    todo.classList.remove(`${temaOposto}-todo`);
    //Adiciona a classe de tema atual
    todo.classList.add(`${temaAtual}-todo`);
  });

  document.querySelectorAll("button").forEach((el) => {
    el.classList.remove(`${temaOposto}-button`);
    el.classList.add(`${temaAtual}-button`);
  });
}
