export const renderHeader = ({
  name = "Saeed Abdilar",
  greeting = "Good Morning 👋",
  avatar = "https://i.pravatar.cc/100?img=12",
} = {}) => {
  return `
  <header class="fixed top-0 left-0 right-0 mx-auto max-w-md bg-white border border-gray-200 px-4 py-2">
    <div class=" flex items-center justify-between bg-white ">
      
      <div class="flex items-center gap-4">
        
        <div class="h-14 w-14 overflow-hidden rounded-full bg-gray-200">
          <img
            src="${avatar}"
            alt="${name}"
            class="h-full w-full object-cover"
          />
        </div>

        <div>
          <p class="text-sm font-medium text-gray-500">
            ${greeting}
          </p>

          <h1 class="mt-1 text-2xl font-bold text-slate-800">
            ${name}
          </h1>
        </div>

      </div>

      <div class="flex items-center gap-4">

        <button
          class="text-slate-800 transition hover:scale-105"
          aria-label="Notifications"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke-width="1.8"
            stroke="currentColor"
            class="h-7 w-7"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75v-.7a6 6 0 1 0-12 0v.7a8.967 8.967 0 0 1-2.312 6.022 23.848 23.848 0 0 0 5.454 1.31m5.715 0a3 3 0 1 1-5.714 0"
            />
          </svg>
        </button>

        <button
          class="text-slate-800 transition hover:scale-105"
          aria-label="Wishlist"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke-width="1.8"
            stroke="currentColor"
            class="h-7 w-7"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="m21.435 6.582-.397-.398a5.374 5.374 0 0 0-7.602 0L12 7.62l-1.436-1.436a5.374 5.374 0 0 0-7.602 0l-.397.398a5.374 5.374 0 0 0 0 7.602l8.374 8.374a1.5 1.5 0 0 0 2.122 0l8.374-8.374a5.374 5.374 0 0 0 0-7.602Z"
            />
          </svg>
        </button>

      </div>

    </div>
    </header>
  `;
};
