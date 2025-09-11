import "./index.css";

import logoImage from "../images/Logo.svg";
import avatarImage from "../images/Avatar.svg";
import editIcon from "../images/edit__logo.svg";
import newPostIcon from "../images/new__post-btn.svg";
import closeIcon from "../images/close__icon.svg";
import pencilIcon from "../images/Pencil__icon.svg";

import {
  enableValidation,
  settings,
  resetValidation,
  toggleButtonState,
  disableButton,
} from "../scripts/validate.js";

import Api from "../utils/Api.js";
import { setButtonText } from "../utils/helpers.js";

document.querySelector(".header__logo").src = logoImage;
document.querySelector(".profile__avatar").src = avatarImage;
document.querySelector(".profile__edit-btn img").src = editIcon;
document.querySelector(".profile__post-btn img").src = newPostIcon;
document.querySelector(".profile__pencil-icon").src = pencilIcon;
document
  .querySelectorAll(".modal__close-button img")
  .forEach((img) => (img.src = closeIcon));

const profileNameEl = document.querySelector(".profile__name");
const profileDescriptionEl = document.querySelector(".profile__description");
const editProfileBtn = document.querySelector(".profile__edit-btn");

const editProfileModal = document.querySelector("#edit-profile-modal");
const editProfileForm = editProfileModal.querySelector(".modal__form");
const editProfileNameInput = editProfileModal.querySelector("#name-input");
const editProfileDescriptionInput =
  editProfileModal.querySelector("#description-input");
const editProfileSubmitBtn = editProfileModal.querySelector(
  ".modal__submit-button"
);
const editProfileCloseButton = editProfileModal.querySelector(
  ".modal__close-button"
);

const newPostBtn = document.querySelector(".profile__post-btn");
const newPostModal = document.querySelector("#new-post-modal");
const newPostFormElement = newPostModal.querySelector(".modal__form");
const newPostSubmitBtn = newPostModal.querySelector(".modal__submit-button");
const newPostImageLinkInput = document.querySelector("#card-image-input");
const newPostCaptionInput = document.querySelector("#caption-input");
const newPostCloseButton = newPostModal.querySelector(".modal__close-button");

const avatarModal = document.querySelector("#avatar-modal");
const avatarForm = avatarModal.querySelector(".modal__form");
const avatarInput = avatarModal.querySelector("#profile-avatar-input");
const avatarSubmitBtn = avatarModal.querySelector(".modal__submit-button");
const avatarCloseBtn = avatarModal.querySelector(".modal__close-button");
const avatarModalBtn = document.querySelector(".profile__avatar-btn");

const deleteModal = document.querySelector("#delete-modal");
const deleteForm = deleteModal.querySelector(".modal__form");
const deleteCloseBtn = deleteModal.querySelector(".modal__close-button");
const deleteCancelBtn = deleteModal.querySelector(".modal__cancel-button");

const previewModal = document.querySelector("#preview-modal");
const previewImageEl = previewModal.querySelector(".modal__image");
const previewNameEl = previewModal.querySelector(".modal__caption");
const previewModalCloseButton = previewModal.querySelector(
  ".modal__close-button"
);

const cardTemplate = document
  .querySelector("#card-template")
  .content.querySelector(".card");
const cardsList = document.querySelector(".cards__list");

let selectedCard = null;
let selectedCardId = null;

function openModal(modal) {
  if (!modal) return;
  modal.classList.add("modal_is-opened");
  document.addEventListener("keydown", handleEscapeKey);
  modal.addEventListener("click", handleOverlayClick);
}

function closeModal(modal) {
  if (!modal) return;
  modal.classList.remove("modal_is-opened");
  document.removeEventListener("keydown", handleEscapeKey);
  modal.removeEventListener("click", handleOverlayClick);
}

function handleEscapeKey(evt) {
  if (evt.key === "Escape") {
    const openedModal = document.querySelector(".modal_is-opened");
    if (openedModal) closeModal(openedModal);
  }
}

function handleOverlayClick(evt) {
  if (evt.target.classList.contains("modal_is-opened")) {
    closeModal(evt.target);
  }
}

function getCardElement(data) {
  const cardElement = cardTemplate.cloneNode(true);
  const cardTitleEl = cardElement.querySelector(".card__title");
  const cardImageEl = cardElement.querySelector(".card__image");
  const cardLikeButtonEl = cardElement.querySelector(".card__like-button");
  const cardDeleteButtonEl = cardElement.querySelector(".card__delete-button");

  cardImageEl.src = data.link;
  cardImageEl.alt = data.name;
  cardTitleEl.textContent = data.name;

  cardLikeButtonEl.addEventListener("click", (evt) => handleLike(evt, data.id));

  cardImageEl.addEventListener("click", () => {
    previewImageEl.src = data.link;
    previewImageEl.alt = data.name;
    previewNameEl.textContent = data.name;
    openModal(previewModal);
  });

  cardDeleteButtonEl.addEventListener("click", () => {
    selectedCard = cardElement;
    selectedCardId = data.id;
    console.log("Selected card ID for deletion:", selectedCardId);
    openModal(deleteModal);
  });

  return cardElement;
}

function handleEditProfileSubmit(evt) {
  evt.preventDefault();
  const submitBtn = evt.submitter;

  setButtonText(submitBtn, true, "Saving...", "Save");

  api
    .editUserInfo({
      name: editProfileNameInput.value,
      about: editProfileDescriptionInput.value,
    })
    .then((data) => {
      profileNameEl.textContent = data.name;
      profileDescriptionEl.textContent = data.about;
      closeModal(editProfileModal);
    })
    .catch(console.error)
    .finally(() => setButtonText(submitBtn, false, "Saving...", "Save"));
}

function handleAddCardSubmit(evt) {
  evt.preventDefault();

  const newCardData = {
    name: newPostCaptionInput.value,
    link: newPostImageLinkInput.value,
  };

  const cardElement = getCardElement(newCardData);
  cardsList.prepend(cardElement);

  evt.target.reset();
  disableButton(newPostSubmitBtn, settings);
  closeModal(newPostModal);
}

function handleDeleteSubmit(evt) {
  evt.preventDefault();
  const submitBtn = evt.submitter;

  if (!selectedCardId) {
    console.error("No card ID selected for deletion!");
    return;
  }

  setButtonText(submitBtn, true, "Deleting...", "Delete");

  api
    .deleteCard(selectedCardId)
    .then(() => {
      if (selectedCard) selectedCard.remove();
      selectedCard = null;
      selectedCardId = null;
      closeModal(deleteModal);
    })
    .catch(console.error)
    .finally(() => setButtonText(submitBtn, false, "Deleting...", "Delete"));
}

function handleLike(evt, id) {
  const button = evt.currentTarget;
  api
    .changeLikeStatus(id, button.classList.contains("card__like-button_active"))
    .then(() => button.classList.toggle("card__like-button_active"))
    .catch(console.error);
}

function handleAvatarSubmit(evt) {
  evt.preventDefault();
  const submitBtn = evt.submitter;

  setButtonText(submitBtn, true, "Saving...", "Save");

  api
    .editAvatarInfo(avatarInput.value)
    .then((data) => {
      document.querySelector(".profile__avatar").src = data.avatar;
      evt.target.reset();
      closeModal(avatarModal);
    })
    .catch(console.error)
    .finally(() => setButtonText(submitBtn, false, "Saving...", "Save"));
}

const api = new Api({
  baseUrl: "https://around-api.en.tripleten-services.com/v1",
  headers: {
    authorization: "6a58f331-6e09-4524-8b2f-db3083403125",
    "Content-Type": "application/json",
  },
});

api
  .getAppInfo()
  .then(([userData, cards]) => {
    profileNameEl.textContent = userData.name;
    profileDescriptionEl.textContent = userData.about;

    cards.forEach((card) => {
      cardsList.append(getCardElement(card));
    });
  })
  .catch(console.error);

editProfileBtn.addEventListener("click", () => {
  editProfileNameInput.value = profileNameEl.textContent;
  editProfileDescriptionInput.value = profileDescriptionEl.textContent;

  resetValidation(editProfileForm, settings);
  toggleButtonState(
    [editProfileNameInput, editProfileDescriptionInput],
    editProfileSubmitBtn,
    settings
  );

  openModal(editProfileModal);
});
editProfileForm.addEventListener("submit", handleEditProfileSubmit);
editProfileCloseButton.addEventListener("click", () =>
  closeModal(editProfileModal)
);

newPostBtn.addEventListener("click", () => openModal(newPostModal));
newPostFormElement.addEventListener("submit", handleAddCardSubmit);
