const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navbar ul");

// Open and close the mobile menu
menuButton.addEventListener("click", function () {
  navigation.classList.toggle("show-menu");

  const isOpen = navigation.classList.contains("show-menu");
  menuButton.setAttribute("aria-expanded", isOpen);
});

// Close menu after clicking a link
const navLinks = document.querySelectorAll(".navbar ul a");

navLinks.forEach(function (link) {
  link.addEventListener("click", function () {
    navigation.classList.remove("show-menu");
    menuButton.setAttribute("aria-expanded", "false");
  });
});
