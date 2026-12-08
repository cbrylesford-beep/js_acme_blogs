// 1. createElemWithText
const createElemWithText = (elemType = "p", textContent = "", className) => {
  const myElem = document.createElement(elemType);
  myElem.textContent = textContent;
  if (className) myElem.classList.add(className);
  return myElem;
};

//2. createSelectOptions
const createSelectOptions = (users) => {
  if (!users) return;
  const options = [];
  for (const user of users) {
    const option = document.createElement("option");
    option.value = user.id;
    option.textContent = user.name;
    options.push(option);
  }
  return options;
};

// 3. toggleCommentSection
const toggleCommentSection = (postId) => {
  if (!postId) return;
  const section = document.querySelector(`section[data-post-id="${postId}"]`);
  if (section) {
    section.classList.toggle("hide");
  }
  return section;
};

// 4. toggleCommentButton
const toggleCommentButton = (postId) => {
  if (!postId) return;
  const button = document.querySelector(`button[data-post-id="${postId}"]`);
  if (button) {
    button.textContent =
      button.textContent === "Show Comments" ? "Hide Comments" : "Show Comments";
  }
  return button;
};

// 5. deleteChildElements
const deleteChildElements = (parentElement) => {
  if (!(parentElement instanceof HTMLElement)) return;
  let child = parentElement.lastElementChild;
  while (child) {
    parentElement.removeChild(child);
    child = parentElement.lastElementChild;
  }
  return parentElement;
};
const addButtonListeners = () => {
  const buttons = document.querySelectorAll("main button");
  if (buttons.length) {
    buttons.forEach((button) => {
      const postId = button.dataset.postId;
      if (postId) {
        button.addEventListener("click", function (event) {
          toggleComments(event, postId);
        });
      }
    });
  }
  return buttons;
};

// 6. addButtonListeners
const removeButtonListeners = () => {
  const buttons = document.querySelectorAll("main button");
  if (buttons.length) {
    buttons.forEach((button) => {
      const postId = button.dataset.postId;
      if (postId) {
        button.removeEventListener("click", function (event) {
          toggleComments(event, postId);
        });
      }
    });
  }
  return buttons;
};

// 7. removeButtonListeners
const createComments = (comments) => {
  if (!comments) return;
  const fragment = document.createDocumentFragment();
  for (const comment of comments) {
    const article = document.createElement("article");
    const h3 = createElemWithText("h3", comment.name);
    const bodyP = createElemWithText("p", comment.body);
    const emailP = createElemWithText("p", `From: ${comment.email}`);
    article.append(h3, bodyP, emailP);
    fragment.append(article);
  }
  return fragment;
};

// 8.createComments
const populateSelectMenu = (users) => {
  if (!users) return;
  const selectMenu = document.getElementById("selectMenu");
  const options = createSelectOptions(users);
  for (const option of options) {
    selectMenu.append(option);
  }
  return selectMenu;
};

// 9. populateSelectMenu
const baseUrl = "https://jsonplaceholder.typicode.com";

// 10. getUsers
const getUsers = async () => {
    try {
        const response = await fetch(`${baseUrl}/users`);
        return await response.json();
    } catch (error) {
        console.error(error);
    }
};

// 11. getUserPosts
const getUserPosts = async (userId) => {
    if (!userId) return undefined;
    try {
        const response = await fetch(`${baseUrl}/posts?userId=${userId}`);
        return await response.json();
    } catch (error) {
        console.error(error);
    }
};

// 12. getUser
const getUser = async (userId) => {
    if (!userId) return undefined;
    try {
        const response = await fetch(`${baseUrl}/users/${userId}`);
        return await response.json();
    } catch (error) {
        console.error(error);
    }
};

// 13. getPostComments
const getPostComments = async (postId) => {
    if (!postId) return undefined;
    try {
        const response = await fetch(`${baseUrl}/comments?postId=${postId}`);
        return await response.json();
    } catch (error) {
        console.error(error);
    }
};

// 14. displayComments
const displayComments = async (postId) => {
    if (!postId) return undefined;
    const section = document.createElement("section");
    section.dataset.postId = postId;
    section.classList.add("comments", "hide");
    const comments = await getPostComments(postId);
    const fragment = createComments(comments);
    section.append(fragment);
    return section;
};

// 15. createPosts
const createPosts = async (posts) => {
    if (!posts) return undefined;
    const fragment = document.createDocumentFragment();
    for (const post of posts) {
        const article = document.createElement("article");
        const h2 = createElemWithText("h2", post.title);
        const bodyP = createElemWithText("p", post.body);
        const postIdP = createElemWithText("p", `Post ID: ${post.id}`);
        const author = await getUser(post.userId);
        const authorP = createElemWithText(
            "p",
            `Author: ${author.name} with ${author.company.name}`
        );
        const catchPhraseP = createElemWithText("p", author.company.catchPhrase);
        const button = createElemWithText("button", "Show Comments");
        button.dataset.postId = post.id;

        article.append(h2, bodyP, postIdP, authorP, catchPhraseP, button);

        const section = await displayComments(post.id);
        article.append(section);
        fragment.append(article);
    }
    return fragment;
};

// 16. displayPosts
const displayPosts = async (posts) => {
    const main = document.querySelector("main");
    const element = posts
        ? await createPosts(posts)
        : createElemWithText(
              "p",
              "Select an Employee to display their posts.",
              "default-text"
          );
    main.append(element);
    return element;
};


// 17. toggleComments
const toggleComments = (event, postId) => {
    if (!event || !postId) return undefined;
    event.target.listener = true;
    const section = toggleCommentSection(postId);
    const button = toggleCommentButton(postId);
    return [section, button];
};

// 18. refreshPosts
const refreshPosts = async (posts) => {
    if (!posts) return undefined;
    const removeButtons = removeButtonListeners();
    const main = deleteChildElements(document.querySelector("main"));
    const fragment = await displayPosts(posts);
    const addButtons = addButtonListeners();
    return [removeButtons, main, fragment, addButtons];
};

// 19. selectMenuChangeEventHandler
const selectMenuChangeEventHandler = async (event) => {
    if (!event) return undefined;
    const selectMenu = event.target;
    if (selectMenu) selectMenu.disabled = true;
    const userId = Number(event?.target?.value) || 1;
    const posts = await getUserPosts(userId);
    const refreshPostsArray = await refreshPosts(posts);
    if (selectMenu) selectMenu.disabled = false;
    return [userId, posts, refreshPostsArray];
};


// 20. initPage
const initPage = async () => {
    const users = await getUsers();
    const select = populateSelectMenu(users);
    return [users, select];
};

// 21. initApp
const initApp = () => {
    initPage();
    const selectMenu = document.querySelector("#selectMenu");
    selectMenu.addEventListener("change", selectMenuChangeEventHandler);
};

// Start the application when DOM is loaded
document.addEventListener("DOMContentLoaded", initApp);
