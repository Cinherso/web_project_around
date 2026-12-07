import Card from "../components/Card.js";
import Section from "../components/Section.js";
import UserInfo from "../components/UserInfo.js";
import FormValidator from "../components/FormValidator.js";
import PopupWithImage from "../components/PopupWithImage.js";
import PopupWithForm from "../components/PopupWithForms.js";
import Api from "../components/Api.js";
import PopupWithConfirmation from "../components/PopupWithConfirmation.js";

const confirmPopup = new PopupWithConfirmation("#popup-confirm");
confirmPopup.setEventListeners();

const api = new Api({
  baseUrl: "https://around-api.es.tripleten-services.com/v1",
  headers: {
    authorization: "55d835a0-16dc-482d-b248-659b74f3feee",
    "Content-Type": "application/json",
  },
});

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

function handleLikeClick(card) {
  const request = card.isLiked()
    ? api.removeLike(card.getId())
    : api.addLike(card.getId());

  request
    .then((updatedCard) => card.setLikeState(updatedCard.isLiked))
    .catch((err) => console.log(err));
}

function handleDeleteClick(card) {
  confirmPopup.setSubmitAction(() => {
    api
      .deleteCard(card.getId())
      .then(() => {
        card.removeCard();
        confirmPopup.close();
      })
      .catch((err) => console.log(err));
  });
  confirmPopup.open();
}

function createCard(data) {
  const card = new Card(
    data,
    "#card-template",
    handleCardClick,
    handleLikeClick,
    handleDeleteClick,
    userInfo.getUserInfo().id,
  );
  return card.generateCard();
}

// Usuario
const userInfo = new UserInfo({
  nameSelector: ".profile__name",
  jobSelector: ".profile__description",
  avatarSelector: ".profile__avatar",
});

let cardsList;

api
  .getAppInfo()
  .then(([userData, initialCards]) => {
    userInfo.setUserInfo({
      name: userData.name,
      job: userData.about,
      avatar: userData.avatar,
      id: userData._id,
    });

    cardsList = new Section(
      {
        items: initialCards,
        renderer: (data) => cardsList.addItem(createCard(data)),
      },
      ".cards",
    );
    cardsList.renderItems();
  })
  .catch((err) => console.log(err));

const profilePopup = new PopupWithForm("#popup-profile", (formData) => {
  profilePopup.renderLoading(true);
  api
    .updateUserInfo({ name: formData.name, about: formData.about })
    .then((userData) => {
      userInfo.setUserInfo({ name: userData.name, job: userData.about });
      profilePopup.close();
    })
    .catch((err) => console.log(err))
    .finally(() => profilePopup.renderLoading(false));
});

profilePopup.setEventListeners();

const addCardPopup = new PopupWithForm("#popup-add-card", (formData) => {
  addCardPopup.renderLoading(true);
  api
    .addCard({ name: formData.title, link: formData.url })
    .then((cardData) => {
      cardsList.addItem(createCard(cardData));
      addCardPopup.close();
    })
    .catch((err) => console.log(err))
    .finally(() => addCardPopup.renderLoading(false));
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

const avatarButton = document.querySelector(".profile__avatar-button");
const avatarForm = document.querySelector('[name="edit-avatar"]');

const avatarPopup = new PopupWithForm("#popup-avatar", (formData) => {
  avatarPopup.renderLoading(true);
  api
    .updateAvatar(formData.avatar)
    .then((userData) => {
      userInfo.setUserInfo({
        name: userData.name,
        job: userData.about,
        avatar: userData.avatar,
      });
      avatarPopup.close();
    })
    .catch((err) => console.log(err))
    .finally(() => avatarPopup.renderLoading(false));
});
avatarPopup.setEventListeners();

const avatarFormValidator = new FormValidator(validationConfig, avatarForm);
avatarFormValidator.enableValidation();

avatarButton.addEventListener("click", () => {
  avatarFormValidator.resetValidation();
  avatarPopup.open();
});
