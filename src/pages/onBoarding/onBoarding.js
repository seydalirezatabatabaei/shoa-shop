const slides = [
  {
   
    desc: "We provide high quality products just for you"
  },
  {
    
    desc: "Your satisfaction is our number one periority"
  },
  {
    
    desc: "Let’s fulfill your fashion needs with shoearight now!"
  }
];

const welcomePage = document.getElementsByClassName("welcomePageOnbording")[0]
const swiperSection = document.getElementsByClassName('swiperSection')[0]
const desc = document.getElementById("desc");
const nextBtn = document.getElementById("nextBtn");

const swiper = new Swiper('.swiper', {
  pagination: {
    el: '.swiper-pagination',
    clickable: true,
  },

  on: {
    init() {
      
      desc.textContent = slides[0].desc;
    },
    slideChange() {
      const i = this.activeIndex;
      
      desc.textContent = slides[i].desc;

      if (i === slides.length - 1) {
        nextBtn.textContent = "Get Started";
      } else {
        nextBtn.textContent = "Next";
      }
    }
  }
});

nextBtn.onclick = () => {
  if (swiper.isEnd) {
    setTimeout(() => {
    window.location.href = "/src/pages/login/login.html";
  }, 3000)
  } else {
    swiper.slideNext();
  }
};

setTimeout(() => {
    welcomePage.classList.add("hidden")
    swiperSection.classList.remove('hidden')
  }, 6000);



