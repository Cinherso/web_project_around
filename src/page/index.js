import Card from "../components/Card.js";
import Section from "../components/Section.js";
import UserInfo from "../components/UserInfo.js";
import FormValidator from "../components/FormValidator.js";
import PopupWithImage from "../components/PopupWithImage.js";
import PopupWithForm from "../components/PopupWithForms.js";

const initialCards = [
  { name: "Alaska", link: "./images/card__image-alaska.jpg" },
  { name: "Grand Canyon", link: "./images/card__image-grand canyon.jpg" },
  { name: "Hawaii", link: "./images/card__image-hawaii.jpg" },
  { name: "New York", link: "./images/card__image-new york.jpg" },
  { name: "Portland", link: "./images/card__image-portland.jpg" },
  { name: "San Francisco", link: "./images/card__image-san francisco.jpg" },
];

const validationConfig = {
  inputSelector: ".popup__input",
  submitButtonSelector: ".popup__button",
  inactiveButtonClass: "popup__button_disabled",
  inputErrorClass: "popup__input_type_error",
  errorClass: "popup__input-error_active",
};

const editButton = document.querySelector(".profile__edit-button");
const addCardButton = document.querySelector(".profile__add-button");
const profileForm = document.querySelector('[name="edit-profile"]');
const addCardForm = document.querySelector('[name="add-card"]');
const nameInput = document.querySelector("#name-input");
const aboutInput = document.querySelector("#about-input");

// Popups
const imagePopup = new PopupWithImage("#popup-image");
imagePopup.setEventListeners();

function handleCardClick(name, link) {
  imagePopup.open(name, link);
}

function createCard(data) {
  const card = new Card(data, "#card-template", handleCardClick);
  return card.generateCard();
}

// Tarjetas
const cardsList = new Section(
  {
    items: initialCards,
    renderer: (data) => cardsList.addItem(createCard(data)),
  },
  ".cards",
);
cardsList.renderItems();

// Usuario
const userInfo = new UserInfo({
  nameSelector: ".profile__name",
  jobSelector: ".profile__description",
});

const profilePopup = new PopupWithForm("#popup-profile", (formData) => {
  userInfo.setUserInfo({ name: formData.name, job: formData.about });
  profilePopup.close();
});
profilePopup.setEventListeners();

const addCardPopup = new PopupWithForm("#popup-add-card", (formData) => {
  cardsList.addItem(createCard({ name: formData.title, link: formData.url }));
  addCardPopup.close();
});
addCardPopup.setEventListeners();

// Validación
const profileFormValidator = new FormValidator(validationConfig, profileForm);
const addCardFormValidator = new FormValidator(validationConfig, addCardForm);
profileFormValidator.enableValidation();
addCardFormValidator.enableValidation();

// Botones
editButton.addEventListener("click", () => {
  const { name, job } = userInfo.getUserInfo();
  nameInput.value = name;
  aboutInput.value = job;
  profileFormValidator.resetValidation();
  profilePopup.open();
});

addCardButton.addEventListener("click", () => {
  addCardFormValidator.resetValidation();
  addCardPopup.open();
});
