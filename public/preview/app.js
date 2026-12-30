/*
  Поведение макета Koala Clash. Всё, что в клиенте делает React, здесь сделано руками:
  переходы по страницам, кнопка подключения, выбор серверов, меню, тосты, диалоги.
  Снаружи (из конструктора) макетом управляют через window.KT - см. конец файла.
*/
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const html = document.documentElement;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const listeners = new Set();
  const emit = (type, value) => listeners.forEach((fn) => { try { fn({ type, value }); } catch (e) { /* конструктор закрыт */ } });

  /* ---------- Иконки боковой панели (components/icons/sidebar-icons.tsx) ---------- */
  const NAV_ICONS = {
    home: ["0 0 20 20","M10.8498 0.334017C10.3692 -0.111339 9.62689 -0.111339 9.15024 0.334017L0.398713 8.45981C0.0236475 8.81141 -0.101374 9.35443 0.0861584 9.83104C0.273691 10.3076 0.730802 10.6241 1.24652 10.6241H1.87163V17.4998C1.87163 18.8788 2.99292 20 4.37206 20H15.624C17.0032 20 18.1245 18.8788 18.1245 17.4998V10.6241H18.7496C19.2653 10.6241 19.7263 10.3076 19.9138 9.83104C20.1014 9.35443 19.9764 8.8075 19.6013 8.45981L10.8498 0.334017ZM9.37294 12.4993H10.6232C11.6585 12.4993 12.4985 13.3392 12.4985 14.3745V18.1248H7.49761V14.3745C7.49761 13.3392 8.3376 12.4993 9.37294 12.4993Z"],
    profiles: ["0 0 21 20","M3 4.125C3 3.03098 3.4346 1.98177 4.20818 1.20818C4.98177 0.434597 6.03098 0 7.125 0C8.21902 0 9.26823 0.434597 10.0418 1.20818C10.8154 1.98177 11.25 3.03098 11.25 4.125C11.25 5.21902 10.8154 6.26823 10.0418 7.04182C9.26823 7.8154 8.21902 8.25 7.125 8.25C6.03098 8.25 4.98177 7.8154 4.20818 7.04182C3.4346 6.26823 3 5.21902 3 4.125ZM12.75 6.375C12.75 5.93179 12.8373 5.49292 13.0069 5.08344C13.1765 4.67397 13.4251 4.30191 13.7385 3.98851C14.0519 3.67512 14.424 3.42652 14.8334 3.25691C15.2429 3.0873 15.6818 3 16.125 3C16.5682 3 17.0071 3.0873 17.4166 3.25691C17.826 3.42652 18.1981 3.67512 18.5115 3.98851C18.8249 4.30191 19.0735 4.67397 19.2431 5.08344C19.4127 5.49292 19.5 5.93179 19.5 6.375C19.5 7.27011 19.1444 8.12855 18.5115 8.76149C17.8786 9.39442 17.0201 9.75 16.125 9.75C15.2299 9.75 14.3715 9.39442 13.7385 8.76149C13.1056 8.12855 12.75 7.27011 12.75 6.375ZM0 16.875C2.81582e-08 14.9853 0.750668 13.1731 2.08686 11.8369C3.42306 10.5007 5.23533 9.75 7.125 9.75C9.01467 9.75 10.8269 10.5007 12.1631 11.8369C13.4993 13.1731 14.25 14.9853 14.25 16.875V16.878L14.249 16.997C14.2469 17.1242 14.2125 17.2487 14.1489 17.3589C14.0854 17.4691 13.995 17.5614 13.886 17.627C11.8451 18.8558 9.50725 19.5035 7.125 19.5C4.653 19.5 2.339 18.816 0.365 17.627C0.255851 17.5615 0.165167 17.4693 0.101487 17.3591C0.0378062 17.2489 0.00322534 17.1243 0.00100005 16.997L0 16.875ZM15.75 16.878L15.749 17.022C15.7434 17.3553 15.6638 17.6832 15.516 17.982C15.7173 17.994 15.9203 18 16.125 18C17.721 18 19.232 17.63 20.576 16.971C20.6973 16.9117 20.8004 16.8208 20.8743 16.7078C20.9482 16.5948 20.9903 16.4639 20.996 16.329L21 16.125C21.0001 15.3028 20.7923 14.494 20.3959 13.7737C19.9995 13.0534 19.4274 12.445 18.7327 12.0052C18.038 11.5654 17.2434 11.3085 16.4228 11.2583C15.6021 11.208 14.7821 11.3662 14.039 11.718C15.1513 13.2071 15.7512 15.0164 15.749 16.875L15.75 16.878Z"],
    proxies: ["0 0 20 16","M0 1.89091C0 0.976485 0.677949 0 1.79487 0H18.2051C19.3221 0 20 0.976485 20 1.89091V5.38182C20 6.29624 19.3221 7.27273 18.2051 7.27273H1.79487C0.677949 7.27273 0 6.29624 0 5.38182V1.89091ZM3.84615 2.90909C3.64214 2.90909 3.44648 2.98571 3.30223 3.1221C3.15797 3.25849 3.07692 3.44348 3.07692 3.63636C3.07692 3.82925 3.15797 4.01423 3.30223 4.15062C3.44648 4.28701 3.64214 4.36364 3.84615 4.36364H5.89744C6.10145 4.36364 6.29711 4.28701 6.44136 4.15062C6.58562 4.01423 6.66667 3.82925 6.66667 3.63636C6.66667 3.44348 6.58562 3.25849 6.44136 3.1221C6.29711 2.98571 6.10145 2.90909 5.89744 2.90909H3.84615ZM0 10.6182C0 9.70376 0.677949 8.72727 1.79487 8.72727H18.2051C19.3221 8.72727 20 9.70376 20 10.6182V14.1091C20 15.0235 19.3221 16 18.2051 16H1.79487C0.677949 16 0 15.0235 0 14.1091V10.6182ZM3.84615 11.6364C3.64214 11.6364 3.44648 11.713 3.30223 11.8494C3.15797 11.9858 3.07692 12.1708 3.07692 12.3636C3.07692 12.5565 3.15797 12.7415 3.30223 12.8779C3.44648 13.0143 3.64214 13.0909 3.84615 13.0909H5.89744C6.10145 13.0909 6.29711 13.0143 6.44136 12.8779C6.58562 12.7415 6.66667 12.5565 6.66667 12.3636C6.66667 12.1708 6.58562 11.9858 6.44136 11.8494C6.29711 11.713 6.10145 11.6364 5.89744 11.6364H3.84615Z"],
    connections: ["0 0 20 20","M18.8679 5.8216C19.6226 6.57277 19.6226 7.79343 18.8679 8.4507L16.2264 11.0798L8.86792 3.75587L11.5094 1.12676C12.2642 0.375587 13.4906 0.375587 14.1509 1.12676L15.8491 2.8169L18.6792 0L20 1.31455L17.1698 4.13145L18.8679 5.8216ZM13.3962 11.2676L12.0755 9.95305L9.43396 12.5822L7.45283 10.6103L10.0943 7.98122L8.77359 6.66667L6.13208 9.29577L4.71698 7.98122L2.07547 10.6103C1.32075 11.3615 1.32075 12.5822 2.07547 13.2394L3.77358 14.9296L0 18.6854L1.32075 20L5.09434 16.2441L6.79245 17.9343C7.54717 18.6854 8.77358 18.6854 9.43396 17.9343L12.0755 15.3052L10.7547 13.9906L13.3962 11.2676Z"],
    rules: ["0 0 20 16","M18 2H10L8 0H2C0.9 0 0.00999999 0.9 0.00999999 2L0 14C0 15.1 0.9 16 2 16H18C19.1 16 20 15.1 20 14V4C20 2.9 19.1 2 18 2ZM5.83 12L3 9.17L4.41 7.76L5.82 9.17L9.36 5.63L10.77 7.04L5.83 12ZM15.41 9L17 10.59L15.59 12L14 10.41L12.41 12L11 10.59L12.59 9L11 7.41L12.41 6L14 7.59L15.59 6L17 7.41L15.41 9Z"],
    logs: ["0 0 20 20","M5.55556 15.5556C5.87037 15.5556 6.13444 15.4489 6.34778 15.2356C6.56111 15.0222 6.66741 14.7585 6.66667 14.4444C6.66593 14.1304 6.55926 13.8667 6.34667 13.6533C6.13407 13.44 5.87037 13.3333 5.55556 13.3333C5.24074 13.3333 4.97704 13.44 4.76444 13.6533C4.55185 13.8667 4.44518 14.1304 4.44444 14.4444C4.4437 14.7585 4.55037 15.0226 4.76444 15.2367C4.97852 15.4507 5.24222 15.557 5.55556 15.5556ZM5.55556 11.1111C5.87037 11.1111 6.13444 11.0044 6.34778 10.7911C6.56111 10.5778 6.66741 10.3141 6.66667 10C6.66593 9.68593 6.55926 9.42222 6.34667 9.20889C6.13407 8.99555 5.87037 8.88889 5.55556 8.88889C5.24074 8.88889 4.97704 8.99555 4.76444 9.20889C4.55185 9.42222 4.44518 9.68593 4.44444 10C4.4437 10.3141 4.55037 10.5781 4.76444 10.7922C4.97852 11.0063 5.24222 11.1126 5.55556 11.1111ZM5.55556 6.66667C5.87037 6.66667 6.13444 6.56 6.34778 6.34667C6.56111 6.13333 6.66741 5.86963 6.66667 5.55556C6.66593 5.24148 6.55926 4.97778 6.34667 4.76444C6.13407 4.55111 5.87037 4.44444 5.55556 4.44444C5.24074 4.44444 4.97704 4.55111 4.76444 4.76444C4.55185 4.97778 4.44518 5.24148 4.44444 5.55556C4.4437 5.86963 4.55037 6.1337 4.76444 6.34778C4.97852 6.56185 5.24222 6.66815 5.55556 6.66667ZM10 15.5556H14.4444C14.7593 15.5556 15.0233 15.4489 15.2367 15.2356C15.45 15.0222 15.5563 14.7585 15.5556 14.4444C15.5548 14.1304 15.4481 13.8667 15.2356 13.6533C15.023 13.44 14.7593 13.3333 14.4444 13.3333H10C9.68518 13.3333 9.42148 13.44 9.20889 13.6533C8.9963 13.8667 8.88963 14.1304 8.88889 14.4444C8.88815 14.7585 8.99481 15.0226 9.20889 15.2367C9.42296 15.4507 9.68667 15.557 10 15.5556ZM10 11.1111H14.4444C14.7593 11.1111 15.0233 11.0044 15.2367 10.7911C15.45 10.5778 15.5563 10.3141 15.5556 10C15.5548 9.68593 15.4481 9.42222 15.2356 9.20889C15.023 8.99555 14.7593 8.88889 14.4444 8.88889H10C9.68518 8.88889 9.42148 8.99555 9.20889 9.20889C8.9963 9.42222 8.88963 9.68593 8.88889 10C8.88815 10.3141 8.99481 10.5781 9.20889 10.7922C9.42296 11.0063 9.68667 11.1126 10 11.1111ZM10 6.66667H14.4444C14.7593 6.66667 15.0233 6.56 15.2367 6.34667C15.45 6.13333 15.5563 5.86963 15.5556 5.55556C15.5548 5.24148 15.4481 4.97778 15.2356 4.76444C15.023 4.55111 14.7593 4.44444 14.4444 4.44444H10C9.68518 4.44444 9.42148 4.55111 9.20889 4.76444C8.9963 4.97778 8.88963 5.24148 8.88889 5.55556C8.88815 5.86963 8.99481 6.1337 9.20889 6.34778C9.42296 6.56185 9.68667 6.66815 10 6.66667ZM2.22222 20C1.61111 20 1.08815 19.7826 0.653333 19.3478C0.218519 18.913 0.000740741 18.3896 0 17.7778V2.22222C0 1.61111 0.217778 1.08815 0.653333 0.653333C1.08889 0.218519 1.61185 0.000740741 2.22222 0H17.7778C18.3889 0 18.9122 0.217778 19.3478 0.653333C19.7833 1.08889 20.0007 1.61185 20 2.22222V17.7778C20 18.3889 19.7826 18.9122 19.3478 19.3478C18.913 19.7833 18.3896 20.0007 17.7778 20H2.22222Z"],
    settings: ["0 0 20 19","M3.33644 2.048C4.36334 1.12852 5.56924 0.431257 6.87844 0C7.25306 0.468824 7.72837 0.847347 8.26915 1.10752C8.80993 1.3677 9.40232 1.50287 10.0024 1.503C10.6025 1.50299 11.1948 1.36798 11.7356 1.10798C12.2764 0.847973 12.7517 0.46964 13.1264 0.000999928C14.4356 0.432257 15.6415 1.12952 16.6684 2.049C16.4504 2.60755 16.3608 3.20797 16.4062 3.80583C16.4515 4.4037 16.6307 4.98372 16.9304 5.503C17.2304 6.02276 17.6435 6.46836 18.1391 6.80679C18.6347 7.14521 19.2001 7.36778 19.7934 7.458C20.0752 8.80677 20.0752 10.1992 19.7934 11.548C18.6334 11.726 17.5634 12.408 16.9304 13.503C16.6305 14.0224 16.4513 14.6026 16.4059 15.2007C16.3606 15.7987 16.4503 16.3993 16.6684 16.958C15.6414 17.8771 14.4356 18.574 13.1264 19.005C12.7517 18.5364 12.2764 18.158 11.7356 17.898C11.1948 17.638 10.6025 17.503 10.0024 17.503C9.40232 17.5031 8.80993 17.6383 8.26915 17.8985C7.72837 18.1587 7.25306 18.5372 6.87844 19.006C5.56924 18.5747 4.36334 17.8775 3.33644 16.958C3.55459 16.3993 3.64431 15.7987 3.59895 15.2007C3.5536 14.6026 3.37434 14.0224 3.07444 13.503C2.77433 12.9834 2.36118 12.538 1.86559 12.1998C1.36999 11.8615 0.804653 11.6391 0.211439 11.549C-0.0704796 10.1999 -0.0704796 8.8071 0.211439 7.458C0.804743 7.36778 1.37014 7.14521 1.86574 6.80679C2.36134 6.46836 2.77445 6.02276 3.07444 5.503C3.37419 4.98372 3.55336 4.4037 3.59871 3.80583C3.64407 3.20797 3.55443 2.60655 3.33644 2.048ZM11.5024 12.1C11.8464 11.9045 12.1482 11.6428 12.3906 11.3301C12.633 11.0174 12.8112 10.6599 12.9149 10.2781C13.0185 9.89626 13.0456 9.49771 12.9946 9.10537C12.9437 8.71303 12.8156 8.33465 12.6177 7.99202C12.4199 7.64938 12.1563 7.34927 11.842 7.10894C11.5277 6.86862 11.169 6.69283 10.7865 6.5917C10.404 6.49058 10.0053 6.46611 9.61326 6.51971C9.22127 6.5733 8.84375 6.70391 8.50244 6.904C7.81902 7.30465 7.32181 7.95936 7.11933 8.72525C6.91684 9.49113 7.02551 10.306 7.42161 10.9921C7.81772 11.6781 8.46912 12.1797 9.23365 12.3872C9.99817 12.5948 10.8138 12.4916 11.5024 12.1Z"]
  };
  const SB_COLLAPSED = "M7.29949 0H12.7005C13.8205 0 14.7087 -8.0237e-08 15.4236 0.0584615C16.1559 0.117949 16.7744 0.243077 17.3405 0.530256C18.2571 0.99779 19.0021 1.74351 19.4687 2.66051C19.7569 3.22462 19.8821 3.8441 19.9415 4.57641C20 5.29128 20 6.17949 20 7.29949V12.7005C20 13.8205 20 14.7087 19.9415 15.4236C19.8821 16.1559 19.7569 16.7744 19.4697 17.3405C19.0025 18.2569 18.2571 19.0019 17.3405 19.4687C16.7744 19.7569 16.1559 19.8821 15.4236 19.9415C14.7087 20 13.8205 20 12.7005 20H7.29949C6.17949 20 5.29128 20 4.57641 19.9415C3.8441 19.8821 3.22564 19.7569 2.66051 19.4697C1.74373 19.0027 0.998374 18.2573 0.531282 17.3405C0.243077 16.7744 0.117949 16.1559 0.0584615 15.4236C-8.0237e-08 14.7087 0 13.8205 0 12.7005V7.29949C0 6.17949 -8.0237e-08 5.29128 0.0584615 4.57641C0.117949 3.8441 0.243077 3.22564 0.530256 2.66051C0.997615 1.74358 1.74335 0.998199 2.66051 0.531282C3.22462 0.243077 3.8441 0.117949 4.57641 0.0584615C5.29128 -8.0237e-08 6.17949 0 7.29949 0ZM4.70154 1.59179C4.06564 1.64308 3.67077 1.74256 3.35795 1.90154C2.7309 2.22109 2.22109 2.7309 1.90154 3.35795C1.74256 3.67077 1.6441 4.06564 1.59179 4.70154C1.53949 5.34769 1.53846 6.17231 1.53846 7.33333V12.6667C1.53846 13.8287 1.53846 14.6533 1.59179 15.2985C1.64308 15.9344 1.74256 16.3292 1.90154 16.6421C2.22109 17.2691 2.7309 17.7789 3.35795 18.0985C3.67077 18.2574 4.06564 18.3559 4.70154 18.4082C5.10359 18.441 5.57436 18.4533 6.15385 18.4595V1.54051C5.57436 1.54564 5.10359 1.55897 4.70154 1.59179ZM14.6462 6.37949C14.5019 6.23544 14.3064 6.15452 14.1026 6.15452C13.8987 6.15452 13.7032 6.23544 13.559 6.37949L10.4821 9.45641C10.338 9.60064 10.2571 9.79615 10.2571 10C10.2571 10.2038 10.338 10.3994 10.4821 10.5436L13.559 13.6205C13.6294 13.6961 13.7143 13.7567 13.8087 13.7988C13.903 13.8408 14.0049 13.8634 14.1082 13.8652C14.2115 13.867 14.3141 13.848 14.4098 13.8094C14.5056 13.7707 14.5926 13.7131 14.6657 13.64C14.7387 13.567 14.7963 13.48 14.835 13.3842C14.8737 13.2884 14.8927 13.1858 14.8909 13.0825C14.889 12.9793 14.8664 12.8774 14.8244 12.783C14.7823 12.6887 14.7217 12.6038 14.6462 12.5333L12.1128 10L14.6462 7.46667C14.7902 7.32244 14.8711 7.12692 14.8711 6.92308C14.8711 6.71923 14.7902 6.52372 14.6462 6.37949Z";
  const SB_EXPANDED = "M7.29949 0H12.7005C13.8205 0 14.7087 -8.0237e-08 15.4236 0.0584615C16.1559 0.117949 16.7744 0.243077 17.3405 0.530256C18.2571 0.99779 19.0021 1.74351 19.4687 2.66051C19.7569 3.22462 19.8821 3.8441 19.9415 4.57641C20 5.29128 20 6.17949 20 7.29949V12.7005C20 13.8205 20 14.7087 19.9415 15.4236C19.8821 16.1559 19.7569 16.7744 19.4697 17.3405C19.0025 18.2569 18.2571 19.0019 17.3405 19.4687C16.7744 19.7569 16.1559 19.8821 15.4236 19.9415C14.7087 20 13.8205 20 12.7005 20H7.29949C6.17949 20 5.29128 20 4.57641 19.9415C3.8441 19.8821 3.22564 19.7569 2.66051 19.4697C1.74373 19.0027 0.998374 18.2573 0.531282 17.3405C0.243077 16.7744 0.117949 16.1559 0.0584615 15.4236C-8.0237e-08 14.7087 0 13.8205 0 12.7005V7.29949C0 6.17949 -8.0237e-08 5.29128 0.0584615 4.57641C0.117949 3.8441 0.243077 3.22564 0.530256 2.66051C0.997615 1.74358 1.74335 0.998199 2.66051 0.531282C3.22462 0.243077 3.8441 0.117949 4.57641 0.0584615C5.29128 -8.0237e-08 6.17949 0 7.29949 0ZM4.70154 1.59179C4.06564 1.64308 3.67077 1.74256 3.35795 1.90154C2.7309 2.22109 2.22109 2.7309 1.90154 3.35795C1.74256 3.67077 1.6441 4.06564 1.59179 4.70154C1.53949 5.34769 1.53846 6.17231 1.53846 7.33333V12.6667C1.53846 13.8287 1.53846 14.6533 1.59179 15.2985C1.64308 15.9344 1.74256 16.3292 1.90154 16.6421C2.22109 17.2691 2.7309 17.7789 3.35795 18.0985C3.67077 18.2574 4.06564 18.3559 4.70154 18.4082C5.10359 18.441 5.57436 18.4533 6.15385 18.4595V1.54051C5.57436 1.54564 5.10359 1.55897 4.70154 1.59179ZM11.5077 6.37949C11.3636 6.52372 11.2827 6.71923 11.2827 6.92308C11.2827 7.12692 11.3636 7.32244 11.5077 7.46667L14.041 10L11.5077 12.5333C11.4321 12.6038 11.3715 12.6887 11.3295 12.783C11.2874 12.8774 11.2648 12.9793 11.263 13.0825C11.2612 13.1858 11.2802 13.2884 11.3188 13.3842C11.3575 13.48 11.4151 13.567 11.4882 13.64C11.5612 13.7131 11.6482 13.7707 11.744 13.8094C11.8398 13.848 11.9424 13.867 12.0457 13.8652C12.1489 13.8634 12.2508 13.8408 12.3452 13.7988C12.4395 13.7567 12.5244 13.6961 12.5949 13.6205L15.6718 10.5436C15.8158 10.3994 15.8968 10.2038 15.8968 10C15.8968 9.79615 15.8158 9.60064 15.6718 9.45641L12.5949 6.37949C12.4506 6.23544 12.2551 6.15452 12.0513 6.15452C11.8474 6.15452 11.6519 6.23544 11.5077 6.37949Z";

  const PAGES = {
    home: 'Главная', profiles: 'Профили', proxies: 'Прокси', connections: 'Подключения',
    rules: 'Правила', logs: 'Логи', settings: 'Настройки'
  };

  const svg = (d, cls = 'size-4', vb = '0 0 24 24') =>
    `<svg class="${cls}" viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const EXTERNAL = '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>';
  const LUCIDE = {
    dots: '<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>',
    edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4z"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
    pencil: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
    'file-text': '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    'list-tree': '<path d="M8 5h13"/><path d="M13 12h8"/><path d="M13 19h8"/><path d="M3 10a2 2 0 0 0 2 2h3"/><path d="M3 5v12a2 2 0 0 0 2 2h3"/>',
    'folder-open': '<path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    gauge: '<path d="m12 14 4-4M3.3 19a10 10 0 1 1 17.4 0"/>',
    locate: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
    pointer: '<path d="M4 4l7 17 2-7 7-2z"/>',
    zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
    play: '<path d="m6 3 14 9-14 9z"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    route: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>'
  };

  /* ---------- Состояние ---------- */
  const state = {
    page: 'home',
    dark: true,
    power: 'off',
    sidebar: false,
    mode: 'rule',
    connectedAt: 0,
    profile: 0,
    selected: { g0: 0, g1: 2, g2: 1, g3: 0 },
    open: { g0: true, g1: false, g2: false, g3: false },
    delays: {}
  };

  /* ---------- Боковая панель ---------- */
  const BTN_CLS = 'peer/menu-button flex w-full items-center gap-2 overflow-hidden rounded-md p-2 text-left text-sm outline-hidden ring-sidebar-ring transition-[width,height,padding,color,background-color,box-shadow] hover:bg-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:ring-1 active:ring-stroke active:bg-accent data-[active=true]:ring-1 data-[active=true]:ring-stroke data-[active=true]:bg-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-2! [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0 hover:ring-1 hover:ring-stroke hover:text-sidebar-accent-foreground h-8 text-sm cursor-pointer';
  $('nav').innerHTML = Object.entries(PAGES).map(([key, label]) => {
    const [vb, d] = NAV_ICONS[key];
    return `<li data-slot="sidebar-menu-item" data-sidebar="menu-item" class="group/menu-item relative"><button data-page-link="${key}" data-tip="${label}" data-tip-side="right" data-slot="sidebar-menu-button" data-sidebar="menu-button" data-size="default" data-active="${key === 'home'}" class="${BTN_CLS}"><svg viewBox="${vb}" fill="currentColor"><path d="${d}"/></svg><span>${label}</span></button></li>`;
  }).join('');

  function setSidebar(expanded) {
    state.sidebar = expanded;
    const sb = $('sb');
    sb.dataset.state = expanded ? 'expanded' : 'collapsed';
    sb.dataset.collapsible = expanded ? '' : 'icon';
    renderModeSw();
    $('sbToggleIcon').innerHTML = `<path d="${expanded ? SB_COLLAPSED : SB_EXPANDED}"/>`;
    $('sbToggle').dataset.tip = expanded ? 'Скрыть панель' : 'Показать панель';
    hideTip();
    emit('sidebar', expanded);
  }
  $('sbToggle').onclick = () => setSidebar(!state.sidebar);
  /* Режим внизу панели (components/sider/outbound-mode-switcher.tsx, с 1.7): ползунок под выбранным
     режимом. Свёрнутая панель - кнопки-значки столбиком, развёрнутая - плитки со значком над подписью */
  function renderModeSw() {
    const icon = !state.sidebar, g = state.mode === 'global';
    const sw = $('modeSw');
    sw.className = `grid rounded-lg border border-stroke bg-foreground/5 p-1 transition-opacity duration-150 ${icon ? 'grid-rows-2' : 'w-full grid-cols-2'} opacity-100`;
    const modes = [['rule', LUCIDE.route, 'По правилам'], ['global', LUCIDE.globe, 'Глобальный']];
    sw.innerHTML = `<span aria-hidden="true" class="col-start-1 row-start-1 rounded-md border border-stroke bg-card shadow-sm transition-transform duration-200 ease-out motion-reduce:transition-none${g ? (icon ? ' translate-y-full' : ' translate-x-full') : ''}"></span>`
      + modes.map(([key, d, label], i) => `<button type="button" role="radio" data-mode="${key}" aria-checked="${state.mode === key}"${icon ? ` aria-label="${label}" data-tip="${label}" data-tip-side="right"` : ''} class="relative flex min-w-0 cursor-pointer items-center justify-center rounded-md font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 ${icon ? `col-start-1 size-8 ${i === 0 ? 'row-start-1' : 'row-start-2'}` : `row-start-1 h-10 flex-col gap-1 px-1 text-xs leading-none ${i === 0 ? 'col-start-1' : 'col-start-2'}`} ${state.mode === key ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}">${svg(d, 'size-4 shrink-0')}${icon ? '' : `<span class="max-w-full truncate">${label}</span>`}</button>`).join('');
  }
  $('modeSw').addEventListener('click', (e) => {
    const b = e.target.closest('[data-mode]');
    if (!b || b.dataset.mode === state.mode) return;
    state.mode = b.dataset.mode;
    renderModeSw();
    toast(state.mode === 'rule' ? 'Режим: по правилам' : 'Режим: глобальный', 'info');
  });
  renderModeSw();

  /* ---------- Страницы ---------- */
  function go(page) {
    if (!PAGES[page]) return;
    state.page = page;
    document.querySelectorAll('.page').forEach((p) => p.classList.toggle('on', p.dataset.page === page));
    document.querySelectorAll('[data-page-link]').forEach((b) => b.dataset.active = String(b.dataset.pageLink === page));
    $('pageTitle').textContent = PAGES[page];
    $('hdrNew').style.display = page === 'profiles' ? '' : 'none';
    $('hdrAction').style.display = page === 'rules' ? 'none' : '';
    rulesHeader();
    setMap();
    $('content').scrollTop = 0;
    // Список прокси прокручивается сам; в клиенте страница монтируется заново и начинает с начала
    document.querySelectorAll('[data-virtuoso-scroller]').forEach((s) => { s.scrollTop = 0; });
    // Класс анимации раскрытия - только у группы, раскрытой сейчас; на заново открытой странице его нет
    document.querySelectorAll('#proxyGroups .animate-proxy-row-enter').forEach((el) => el.classList.remove('animate-proxy-row-enter'));
    closePortals();
    replay();
    emit('page', page);
  }
  document.addEventListener('click', (e) => {
    const link = e.target.closest('[data-page-link]');
    if (link) go(link.dataset.pageLink);
  });

  /* Перезапуск анимаций появления: в клиенте страница монтируется заново при переходе */
  function replay() {
    const cur = document.querySelector('.page.on');
    if (!cur) return;
    cur.style.display = 'none';
    void cur.offsetHeight;
    cur.style.display = '';
  }

  /* Карта - картинка фона обёртки (App.tsx). Не на главной - заранее размытая map-*-soft: размывать
     окно целиком клиенту дорого */
  function setMap() {
    const name = `map-${state.dark ? 'dark' : 'light'}${state.page === 'home' ? '' : '-soft'}.webp`;
    $('wrapper').style.backgroundImage = `url("${name}")`;
  }

  /* ---------- Тема клиента: тёмная / светлая ---------- */
  function setDark(dark) {
    state.dark = dark;
    html.classList.toggle('dark', dark);
    html.style.colorScheme = dark ? 'dark' : 'light';
    // App.tsx задаёт цвет обёртки инлайн-стилем и меняет картинку карты
    $('wrapper').style.backgroundColor = dark ? '#080F16' : '#C5D4F1';
    setMap();
    document.querySelectorAll('[data-theme-tab]').forEach((t) => {
      t.dataset.state = (t.dataset.themeTab === (dark ? 'dark' : 'light')) ? 'checked' : 'unchecked';
    });
    document.querySelectorAll('[data-sonner-toaster]').forEach((t) => t.dataset.theme = dark ? 'dark' : 'light');
    emit('dark', dark);
  }

  /* ---------- Кнопка подключения ---------- */
  let loadTimer = 0;
  function setPower(s) {
    clearTimeout(loadTimer);
    state.power = s;
    const c = $('powerCircle'), on = s === 'on';
    c.className = c.className.replace(/from-gradient-start-power-\w+\/\d+ to-gradient-end-power-\w+\/\d+ border-stroke-power-\w+/,
      on ? 'from-gradient-start-power-on/60 to-gradient-end-power-on/60 border-stroke-power-on' : 'from-gradient-start-power-off/50 to-gradient-end-power-off/50 border-stroke-power-off');
    // С 1.7 спиннер есть только во время подключения (pages/home.tsx), иконки - пауза, питание, ошибка
    const box = c.querySelector('.relative');
    box.querySelector('svg[role=status]')?.remove();
    if (s === 'loading') box.insertAdjacentHTML('afterbegin', '<svg role="status" aria-label="Loading" class="size-4 animate-spin absolute inset-0 m-auto size-16 text-[#FAFAFA]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>');
    const vis = [s === 'on', s === 'off', s === 'error'];
    [...box.querySelectorAll('img')].forEach((k, i) => {
      k.classList.toggle('opacity-100', vis[i]); k.classList.toggle('scale-100', vis[i]);
      k.classList.toggle('opacity-0', !vis[i]); k.classList.toggle('scale-90', !vis[i]);
    });
    $('statusText').textContent = { off: 'Отключено', on: 'Подключено', loading: 'Подключение...', error: 'Проблема с ядром' }[s];
    for (const id of ['timer', 'traffic']) {
      const el = $(id);
      el.classList.toggle('opacity-100', on); el.classList.toggle('opacity-0', !on);
      el.classList.toggle('translate-y-0', on);
    }
    if (on && !state.connectedAt) state.connectedAt = Date.now() - 5000;
    if (!on) state.connectedAt = 0;
    tick();
    emit('power', s);
  }
  $('power').onclick = () => {
    if (state.power === 'on' || state.power === 'loading') { setPower('off'); return; }
    setPower('loading');
    loadTimer = setTimeout(() => setPower('on'), 1400);
  };
  const fmtSpeed = (b) => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB/s' : b > 1024 ? (b / 1024).toFixed(0) + ' KB/s' : b + ' B/s';
  function tick() {
    if (state.power !== 'on') { $('timer').textContent = '00:00:00'; return; }
    const t = Math.floor((Date.now() - state.connectedAt) / 1000);
    const p = (n) => String(n).padStart(2, '0');
    $('timer').textContent = `${p(Math.floor(t / 3600))}:${p(Math.floor(t / 60) % 60)}:${p(t % 60)}`;
    $('up').textContent = fmtSpeed(Math.round(20000 + Math.random() * 180000));
    $('down').textContent = fmtSpeed(Math.round(300000 + Math.random() * 4200000));
  }
  setInterval(tick, 1000);
  $('groupSelector').onclick = () => go('proxies');

  /* ---------- Профили ---------- */
  /* Логотипы провайдеров (заголовок подписки profile-logo): клиент скачивает картинку и кладёт её в профиль как data: */
  const logo = (bg, body) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">${bg}</linearGradient></defs><rect width="64" height="64" fill="url(#g)"/>${body}</svg>`);
  const LOGOS = {
    premium: logo('<stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#8b5cf6"/>', '<path d="M32 14l14 5v11c0 9-6 16-14 20-8-4-14-11-14-20V19z" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>'),
    lite: logo('<stop offset="0" stop-color="#fbbf24"/><stop offset="1" stop-color="#f43f5e"/>', '<path d="M35 12 20 36h11l-3 16 16-25H33z" fill="#fff"/>'),
    family: logo('<stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#f1f5f9"/>', '<circle cx="32" cy="32" r="17" fill="#16a34a"/><path d="M24 33l6 6 11-13" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>')
  };
  /* updated/every - подвал удалённого профиля: «Обновлено: ...» и интервал автообновления */
  const PROFILES = [
    { name: 'Koala VPN · Premium', traffic: '184.2 GB', days: '23', updated: '5 минут назад', every: '12 ч', logo: LOGOS.premium },
    { name: 'Рабочий', traffic: '∞', days: '∞' },
    { name: 'Резервный · Lite', traffic: '12.7 GB', days: '4', updated: 'день назад', every: '1 д', logo: LOGOS.lite },
    { name: 'Семейный', traffic: '512 GB', days: '61', updated: '2 часа назад', every: '6 ч', logo: LOGOS.family }
  ];
  /* Логотип на главной - как в home.tsx: картинки нет совсем, если у профиля нет логотипа */
  function setHomeLogo(src) {
    const head = document.querySelector('[data-guide="home-profile-header"]');
    let img = head.querySelector(':scope > img');
    if (!src) { img?.remove(); return; }
    if (!img) { img = document.createElement('img'); img.alt = ''; img.className = 'w-10 h-10 rounded-full'; head.prepend(img); }
    img.src = src;
  }
  setHomeLogo(PROFILES[state.profile].logo);
  const clock = svg('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>', 'size-3');
  function renderProfiles() {
    $('profileGrid').innerHTML = PROFILES.map((p, i) => {
      const act = i === state.profile;
      const remote = !!p.updated;
      const foot = remote ? `<span>Обновлено: ${p.updated}</span><span class="flex items-center gap-1">${clock}${p.every}</span>` : '<span>Локальный профиль</span>';
      return `<div class="relative col-span-1"><div role="button" tabindex="0" aria-selected="${act}" aria-busy="false" data-profile="${i}" class="group relative rounded-2xl backdrop-blur-3xl border px-4 pt-3 pb-2 cursor-pointer transition-all duration-200 ${act ? 'border-stroke-profile-active bg-profile-active hover:bg-profile-active/90' : 'border-stroke-profile-inactive bg-profile-inactive hover:bg-accent/60'}"><div class="w-full h-full">
        <div class="flex items-center gap-2">${p.logo ? `<img src="${p.logo}" alt="" class="size-7 rounded-full object-cover shrink-0">` : ''}<div class="flex items-center gap-1 flex-1 min-w-0"><h3 title="${esc(p.name)}" class="text-sm font-semibold truncate leading-tight">${esc(p.name)}</h3></div><div class="shrink-0 -mr-1 flex items-center">${remote ? `<button data-act="refresh-profile" data-slot="button" data-variant="ghost" data-size="icon-sm" class="inline-flex items-center justify-center rounded-lg transition-all hover:bg-accent/50 text-foreground size-8 p-1 bg-clip-content cursor-pointer">${svg(LUCIDE.refresh, 'text-base text-muted-foreground size-4')}</button>` : ''}<button data-menu="profile" data-slot="button" data-variant="ghost" data-size="icon-sm" class="inline-flex items-center justify-center rounded-lg transition-all hover:bg-accent/50 text-foreground size-8 p-1 bg-clip-content cursor-pointer">${svg(LUCIDE.dots, 'text-base text-muted-foreground size-4')}</button></div></div>
        <div class="grid grid-cols-2 mt-2"><div class="pr-3 border-r border-foreground/10 justify-items-center"><div class="text-[11px] text-muted-foreground">Трафика осталось:</div><div class="text-sm font-bold mt-0.5 leading-tight">${p.traffic}</div></div><div class="pl-3 justify-items-center"><div class="text-[11px] text-muted-foreground">Дней осталось:</div><div class="text-sm font-bold mt-0.5 leading-tight">${p.days}</div></div></div>
        <div class="border-t border-foreground/10 mt-3 pt-2 flex items-center justify-between text-[11px] text-muted-foreground">${foot}</div>
      </div></div></div>`;
    }).join('');
  }
  /* Переключение - как в profile-item.tsx: пока ядро перезапускается (и ещё 500 мс), у всех карточек
     aria-busy и курсор ожидания, а та, на которую щёлкнули, тускнеет и чуть сжимается */
  let switching = false;
  $('profileGrid').addEventListener('click', (e) => {
    if (e.target.closest('[data-menu], [data-act]') || switching) return;
    const card = e.target.closest('[data-profile]');
    if (!card) return;
    const i = +card.dataset.profile;
    if (i === state.profile) return;
    const cards = [...document.querySelectorAll('[data-profile]')];
    const busy = (on) => cards.forEach((c) => { c.setAttribute('aria-busy', String(on)); c.classList.toggle('cursor-wait', on); });
    switching = true;
    busy(true);
    card.classList.add('opacity-60', 'scale-[0.98]');
    setTimeout(() => {
      const prevCard = document.querySelector(`[data-profile="${state.profile}"]`);
      state.profile = i;
      const ACT = 'border-stroke-profile-active bg-profile-active hover:bg-profile-active/90'.split(' ');
      const INACT = 'border-stroke-profile-inactive bg-profile-inactive hover:bg-accent/60'.split(' ');
      if (prevCard) { prevCard.classList.remove(...ACT); prevCard.classList.add(...INACT); prevCard.setAttribute('aria-selected', 'false'); }
      card.classList.remove(...INACT); card.classList.add(...ACT); card.setAttribute('aria-selected', 'true');
      $('homeProfile').textContent = PROFILES[i].name;
      setHomeLogo(PROFILES[i].logo);
      $('trafficLeft').textContent = PROFILES[i].traffic;
      setTimeout(() => {
        card.classList.remove('opacity-60', 'scale-[0.98]');
        busy(false);
        switching = false;
        toast(`Профиль «${PROFILES[i].name}» активирован`, 'success');
      }, 500);
    }, 400);
  });

  /* ---------- Прокси (components/proxies/proxy-item.tsx) ---------- */
  const GROUPS = [
    { id: 'g0', name: '🚀 Выбор сервера', type: 'Selector', icon: 'pointer', proxies: [
      ['🇳🇱 Нидерланды · Амстердам', 'VLESS Reality', 48], ['🇩🇪 Германия · Франкфурт', 'VLESS Reality', 62],
      ['🇫🇮 Финляндия · Хельсинки', 'Hysteria2 · 🇫🇮→🇩🇪', 71], ['🇯🇵 Япония · Токио', 'Trojan · релей 🇰🇷', 614],
      ['🇺🇸 США · Нью-Йорк', 'VMess', 138], ['🇬🇧 Великобритания · Лондон', 'Shadowsocks', 0],
      ['🇹🇷 Турция · Стамбул', 'VLESS', 95], ['🇰🇿 Казахстан · Алматы', 'VLESS Reality · 🇪🇺 выход', 39],
      ['🇸🇪 Швеция · Стокгольм', 'WireGuard', 83]
    ] },
    { id: 'g1', name: '⚡ Автовыбор', type: 'URLTest', icon: 'zap', proxies: [
      ['🇳🇱 Нидерланды · Амстердам', 'VLESS Reality', 48], ['🇩🇪 Германия · Франкфурт', 'VLESS Reality', 62],
      ['🇫🇮 Финляндия · Хельсинки', 'Hysteria2', 71], ['🇰🇿 Казахстан · Алматы', 'VLESS Reality', 39]
    ] },
    { id: 'g2', name: '🎬 YouTube', type: 'Selector', img: 'youtube', proxies: [
      ['🚀 Выбор сервера', 'Selector', -1], ['🇩🇪 Германия · Франкфурт', 'VLESS Reality', 62], ['DIRECT', 'Direct', -1]
    ] },
    { id: 'g3', name: '🌍 Остальной трафик', type: 'Selector', img: 'world', proxies: [
      ['DIRECT', 'Direct', -1], ['🚀 Выбор сервера', 'Selector', -1], ['REJECT', 'Reject', -1]
    ] }
  ];
  /* Цвет значка и бейджа по типу группы - как groupTypeColor в pages/proxies.tsx */
  const TYPE_COLOR = {
    Selector: 'border-blue-500/40 bg-blue-500/8 text-blue-800 dark:text-blue-300 dark:border-blue-400/40',
    URLTest: 'border-emerald-500/40 bg-emerald-500/8 text-emerald-800 dark:text-emerald-300 dark:border-emerald-400/40'
  };
  /* Картинки групп, как их присылают провайдеры (поле icon группы): логотипы без своего фона */
  const GROUP_IMG = {
    youtube: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect x="3" y="10" width="42" height="28" rx="9" fill="#ff0033"/><path d="M20 17v14l12-7z" fill="#fff"/></svg>',
    world: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><circle cx="24" cy="24" r="19" fill="#2f8cff"/><path d="M13 13c4-2 10 0 10 4s-5 4-4 8 6 5 2 9c-3 2-7-2-8-7s-4-10 0-14z" fill="#4cd471"/><path d="M30 9c5 1 8 5 10 10-3 1-6-1-8 1s0 6-3 6-4-6-2-9-2-6 3-8z" fill="#4cd471"/></svg>'
  };
  /* Avatar у клиента без фона (bg-transparent), квадрат по типу - когда картинки нет */
  const groupIcon = (g) => g.img
    ? `<span data-slot="avatar" data-size="default" class="group/avatar relative flex shrink-0 overflow-hidden select-none bg-transparent rounded-md size-9"><img data-slot="avatar-image" class="aspect-square size-full" alt="" src="data:image/svg+xml;utf8,${encodeURIComponent(GROUP_IMG[g.img])}"></span>`
    : `<div class="flex items-center justify-center shrink-0 size-9 rounded-md ${TYPE_COLOR[g.type]}">${svg(LUCIDE[g.icon])}</div>`;
  /* Как delayColorClass/delayContent в proxy-item.tsx: -1 - не проверялся, 0 - таймаут, порог 500 мс */
  const delayCls = (d) => d < 0 ? 'text-primary' : d === 0 ? 'text-destructive' : d < 500 ? 'text-success' : 'text-warning';
  const delayText = (d) => d < 0 ? svg(LUCIDE.gauge, 'size-3.5') : d === 0 ? '–' : d;

  const TONES = {
    sel:'bg-primary/10 hover:bg-primary/15 border-primary/30 shadow-sm shadow-primary/10',
    off: 'hover:bg-accent/50'
  };
  /* Как React: меняем только классы, элемент остаётся тем же - иначе обрываются переходы и эффекты нажатия */
  function setTone(el, tone) {
    Object.values(TONES).forEach((t) => t.split(' ').forEach((c) => el.classList.remove(c)));
    TONES[tone].split(' ').forEach((c) => el.classList.add(c));
  }
  function proxyCard(g, p, i) {
    const [name, type, d0] = p;
    const d = state.delays[g.id + i] ?? d0;
    const tone = TONES[state.selected[g.id] === i ? 'sel' : 'off'];
    return `<div data-slot="card" data-proxy="${g.id}:${i}" class="text-card-foreground flex flex-col gap-6 rounded-xl border shadow-sm w-full gap-0 py-0 rounded-lg cursor-pointer transition-all duration-150 relative overflow-hidden ${tone}"><div data-slot="card-content" class="pl-4 pr-4 py-2"><div class="flex gap-1"><div class="flex flex-col gap-0 flex-1 min-w-0"><div class="flex items-center gap-1.5"><span class="text-sm truncate" title="${esc(name)}">${esc(name)}</span></div><div class="text-[11px] text-muted-foreground leading-none mt-0.5"><span>${type}</span></div></div><div class="flex items-center justify-center gap-0.5 shrink-0"><button data-delay="${g.id}:${i}" data-slot="button" data-variant="ghost" data-size="default" class="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm transition-all hover:bg-accent/50 text-foreground h-7 w-8 min-w-8 px-0 text-xs font-medium cursor-pointer"><span class="relative inline-flex items-center justify-center w-full"><span class="${delayCls(d)}">${delayText(d)}</span></span></button></div></div></div></div>`;
  }

  // Кнопки в шапке раскрытой группы
  const groupActions = (g) => `<div class="flex items-center" data-group-actions><button data-act="locate" data-tip="К выбранному" data-slot="button" data-variant="ghost" data-size="icon-sm" class="inline-flex items-center justify-center rounded-lg text-sm font-medium transition-all hover:bg-accent/50 text-foreground size-8 p-1 bg-clip-content">${svg(LUCIDE.locate)}</button><button data-test="${g.id}" data-tip="Проверить задержку" data-slot="button" data-variant="ghost" data-size="icon-sm" class="inline-flex items-center justify-center rounded-lg text-sm font-medium transition-all hover:bg-accent/50 text-foreground size-8 p-1 bg-clip-content">${svg(LUCIDE.gauge)}</button></div>`;
  // Каждая шапка группы и блок её серверов - в своей обёртке, как элементы GroupedVirtuoso
  function groupHead(g, gi) {
    const open = state.open[g.id];
    const cur = g.proxies[state.selected[g.id]]?.[0] ?? '';
    return `<div data-index="0" data-item-index="${gi}" style="overflow-anchor: none;"><div class="w-full px-2 pb-2"><div data-slot="card" data-group="${g.id}" ${gi === 0 ? 'data-guide="proxies-first-group"' : ''} data-guide-open="${open}" class="text-card-foreground flex flex-col gap-6 rounded-xl border shadow-sm w-full relative isolate bg-card/50 backdrop-blur-3xl cursor-pointer py-0 transition-all duration-200 hover:bg-card/65 ${open ? 'z-10 shadow-md' : 'hover:shadow-sm'}">
        <div data-slot="card-content" class="w-full px-4 py-3"><div class="flex justify-between items-center"><div class="flex items-center gap-3 min-w-0 flex-1">
          ${groupIcon(g)}
          <div class="flex flex-col gap-0.5 min-w-0"><div class="flex items-center gap-2"><span class="text-sm font-semibold truncate leading-tight">${esc(g.name)}</span><span data-slot="badge" data-variant="ghost" class="inline-flex items-center justify-center border w-fit whitespace-nowrap shrink-0 gap-1 overflow-hidden text-[10px] px-1.5 py-0 h-4 rounded font-semibold uppercase tracking-wider ${TYPE_COLOR[g.type]}">${g.type}</span></div>
          <span class="text-xs text-muted-foreground truncate leading-tight">${esc(cur)}</span></div></div>
          <div class="flex items-center gap-0.5 shrink-0">${open ? groupActions(g) : ''}
          ${svg(LUCIDE.chevron, `transition-transform duration-200 ml-1 size-5 ${open ? 'rotate-180' : ''}`)}</div>
        </div></div></div></div></div>`;
  }
  // Серверы группы. Как в клиенте, каждая строка - отдельный элемент списка со своей подложкой, число
  // колонок - по ширине окна (calcCols). Анимация раскрытия - только у группы, которую раскрыли сейчас
  // (recentlyOpenedRef), каждая следующая строка - на 40 мс позже
  const calcCols = () => (matchMedia('(min-width: 1536px)').matches ? 5 : matchMedia('(min-width: 1280px)').matches ? 4 : matchMedia('(min-width: 1024px)').matches ? 3 : 2);
  const groupRows = (g, gi, animate) => {
    const cols = calcCols();
    const rows = Math.ceil(g.proxies.length / cols);
    return Array.from({ length: rows }, (_, r) => {
      const last = r === rows - 1;
      const cls = ['mx-2 bg-card/30 border-x border-border/50', r === 0 && '-mt-5 pt-3', last && 'rounded-b-xl border-b shadow-sm mb-2', animate && 'animate-proxy-row-enter'].filter(Boolean).join(' ');
      const delay = animate ? ` style="animation-delay: ${Math.min(r * 0.04, 0.3)}s;"` : '';
      const cards = g.proxies.slice(r * cols, r * cols + cols).map((p, i) => proxyCard(g, p, r * cols + i)).join('');
      return `<div data-index="0" data-item-group-index="${gi}" style="overflow-anchor: none;"><div class="flow-root"><div class="${cls}"${delay}><div ${gi === 0 ? 'data-guide="proxies-first-group-row"' : ''} class="grid gap-2 px-3 pt-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5${last ? ' pb-3' : ''}">${cards}</div></div></div></div>`;
    }).join('');
  };
  const reindex = () => [...$('proxyGroups').children].forEach((el, i) => { el.dataset.index = String(i); });

  function renderProxies() {
    $('proxyGroups').innerHTML = GROUPS.map((g, gi) => groupHead(g, gi) + (state.open[g.id] ? groupRows(g, gi, false) : '')).join('');
    reindex();
  }
  // При смене ширины окна меняется число колонок - клиент пересобирает строки, макет тоже
  let lastCols = calcCols();
  addEventListener('resize', () => { const c = calcCols(); if (c !== lastCols) { lastCols = c; renderProxies(); } });
  // Раскрытие и сворачивание меняют только эту группу: шапка остаётся на месте (стрелка поворачивается
  // плавно), блок серверов добавляется или убирается. Остальные группы не перерисовываются
  function toggleGroup(gid) {
    const gi = GROUPS.findIndex((x) => x.id === gid);
    const g = GROUPS[gi];
    const open = state.open[gid] = !state.open[gid];
    const card = $('proxyGroups').querySelector(`[data-group="${gid}"]`);
    const wrap = card.closest('[data-item-index]');
    card.dataset.guideOpen = String(open);
    card.classList.toggle('z-10', open);
    card.classList.toggle('shadow-md', open);
    card.classList.toggle('hover:shadow-sm', !open);
    const chevron = card.querySelector('svg.ml-1');
    chevron.classList.toggle('rotate-180', open);
    if (open) {
      chevron.insertAdjacentHTML('beforebegin', groupActions(g));
      wrap.insertAdjacentHTML('afterend', groupRows(g, gi, true));
    } else {
      card.querySelector('[data-group-actions]')?.remove();
      while (wrap.nextElementSibling?.dataset.itemGroupIndex === String(gi)) wrap.nextElementSibling.remove();
    }
    reindex();
  }
  $('proxyGroups').addEventListener('click', (e) => {
    const test = e.target.closest('[data-test]');
    if (test) { e.stopPropagation(); testGroup(test.dataset.test); return; }
    if (e.target.closest('[data-act="locate"]')) { e.stopPropagation(); return; }
    const delay = e.target.closest('[data-delay]');
    if (delay) { e.stopPropagation(); testOne(delay.dataset.delay); return; }
    const head = e.target.closest('[data-group]');
    if (head) { toggleGroup(head.dataset.group); return; }
    const card = e.target.closest('[data-proxy]');
    if (card) {
      const [gid, i] = card.dataset.proxy.split(':');
      const g = GROUPS.find((x) => x.id === gid);
      const prev = state.selected[gid];
      state.selected[gid] = +i;
      const prevEl = document.querySelector(`[data-proxy="${gid}:${prev}"]`);
      if (prevEl && prev !== +i) setTone(prevEl, 'off');
      setTone(card, 'sel');
      const sub = document.querySelector(`[data-group="${gid}"] span.text-xs`);
      if (sub) sub.textContent = g.proxies[+i][0];
      if (gid === 'g0') $('homeProxy').textContent = GROUPS[0].proxies[+i][0];
    }
  });
  function spinIn(btn) {
    const span = btn.querySelector('span > span');
    if (span) span.outerHTML = `<span class="kt-spin inline-flex">${svg(LUCIDE.refresh, 'size-3')}</span>`;
  }
  function testOne(key) {
    const btn = document.querySelector(`[data-delay="${key}"]`);
    if (btn) spinIn(btn);
    setTimeout(() => {
      const r = Math.random();
      const d = r < 0.08 ? 0 : r < 0.22 ? Math.round(500 + Math.random() * 400) : Math.round(30 + Math.random() * 240);
      state.delays[key.replace(':', '')] = d;
      const b = document.querySelector(`[data-delay="${key}"]`);
      if (b) b.firstElementChild.innerHTML = `<span class="${delayCls(d)}">${delayText(d)}</span>`;
    }, 500 + Math.random() * 600);
  }
  function testGroup(gid) {
    const g = GROUPS.find((x) => x.id === gid);
    g.proxies.forEach((p, i) => { if (p[2] >= 0) testOne(`${gid}:${i}`); });
  }

  /* ---------- Подключения ---------- */
  const CONNS = [
    ['chrome.exe', 'www.youtube.com:443', '🇩🇪 Германия · Франкфурт', '12.4 MB', '380 KB', true],
    ['Spotify.exe', 'spclient.wg.spotify.com:443', '🇳🇱 Нидерланды · Амстердам', '2.1 MB', '96 KB', true],
    ['Discord.exe', 'gateway.discord.gg:443', '🇫🇮 Финляндия · Хельсинки', '840 KB', '120 KB', true],
    ['steam.exe', 'store.steampowered.com:443', 'DIRECT', '31.7 MB', '1.2 MB', false],
    ['Code.exe', 'api.github.com:443', '🇳🇱 Нидерланды · Амстердам', '410 KB', '52 KB', true],
    ['svchost.exe', 'time.windows.com:123', 'DIRECT', '2 KB', '2 KB', false]
  ];
  let connTab = 'active';
  function renderConns() {
    $('connTabs').innerHTML = [['active', 'Активные'], ['closed', 'Закрытые']].map(([k, l]) => tabBtn(k, l, connTab === k, 'conn-tab')).join('');
    const list = connTab === 'active' ? CONNS : CONNS.slice(3, 5);
    $('connList').innerHTML = list.map(([app, host, via, down, up, proxied], i) => `<div class="px-2 pb-2" style="height:72px"><div class="w-full h-full flex items-center cursor-pointer rounded-xl border transition-all duration-200 ease-out ${i === 0 && connTab === 'active' ? 'border-stroke-power-on/30 bg-linear-to-r from-gradient-start-power-on/[0.06] to-card/40 hover:border-stroke-power-on/50 shadow-sm' : 'border-border bg-card/40 hover:bg-accent/50'}"><div class="pl-3"><div class="size-12 rounded-lg bg-muted flex items-center justify-center shrink-0"><span class="text-xs font-semibold text-muted-foreground">${app.slice(0, 2).toUpperCase()}</span></div></div><div class="px-3 flex flex-col gap-1 min-w-0 grow"><span class="text-sm font-medium truncate">${app} → ${host}</span><span class="text-xs text-muted-foreground truncate">${esc(via)} · ${down} ↓ ${up} ↑</span></div><div class="pr-3 shrink-0"><span data-slot="badge" data-variant="outline" class="inline-flex items-center justify-center rounded-full border px-2 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 gap-1 overflow-hidden border-border text-foreground">${proxied ? 'PROXY' : 'DIRECT'}</span></div></div></div>`).join('');
  }
  function tabBtn(key, label, active, kind) {
    return `<button role="tab" data-${kind}="${key}" data-slot="tabs-trigger" data-state="${active ? 'active' : 'inactive'}" class="relative inline-flex h-full items-center justify-center gap-1 rounded-sm px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-all duration-200 text-muted-foreground hover:text-foreground border border-transparent cursor-pointer group-data-[variant=default]/tabs-list:data-[state=active]:bg-gradient-to-br group-data-[variant=default]/tabs-list:data-[state=active]:from-gradient-start-power-on/15 group-data-[variant=default]/tabs-list:data-[state=active]:to-gradient-end-power-on/15 group-data-[variant=default]/tabs-list:data-[state=active]:border-stroke-power-on/50 group-data-[variant=default]/tabs-list:data-[state=active]:text-foreground group-data-[variant=default]/tabs-list:data-[state=active]:shadow-sm">${label}</button>`;
  }
  $('connTabs').addEventListener('click', (e) => {
    const t = e.target.closest('[data-conn-tab]');
    if (t) { connTab = t.dataset.connTab; renderConns(); }
  });

  /* ---------- Логи ---------- */
  const LOG_BADGE = { error: 'bg-destructive/15 text-destructive', warning: 'bg-warning/20 text-amber-700 dark:text-warning', info: 'bg-primary/10 text-primary', debug: 'bg-muted text-muted-foreground' };
  const LOGS = [
    ['info', '[TCP] 127.0.0.1:52144 --> www.youtube.com:443 match DomainSuffix(youtube.com) using 🎬 YouTube[🇩🇪 Германия · Франкфурт]'],
    ['info', '[TCP] 127.0.0.1:52151 --> spclient.wg.spotify.com:443 match DomainKeyword(spotify) using 🚀 Выбор сервера[🇳🇱 Нидерланды · Амстердам]'],
    ['debug', '[DNS] resolve gateway.discord.gg A --> 162.159.135.232'],
    ['warning', '[Provider] proxy-providers: koala update failed, retry in 30s'],
    ['info', '[TCP] 127.0.0.1:52160 --> store.steampowered.com:443 match ProcessName(steam.exe) using DIRECT'],
    ['error', 'dial tcp 203.0.113.7:443: i/o timeout (🇬🇧 Великобритания · Лондон)'],
    ['info', '[UDP] 127.0.0.1:61022 --> 8.8.8.8:53 match GeoIP(US) using 🚀 Выбор сервера[🇳🇱 Нидерланды · Амстердам]'],
    ['debug', '[Sniffer] sniff TLS [www.google.com:443] → www.google.com'],
    ['info', '[TCP] 127.0.0.1:52177 --> gosuslugi.ru:443 match DomainSuffix(gosuslugi.ru) using DIRECT']
  ];
  $('logList').innerHTML = LOGS.map(([type, payload], i) => `<div class="select-text grid grid-cols-[var(--log-seq-width,3ch)_auto_3.75rem_1fr] items-baseline gap-x-1 mx-2 px-3 py-1.5 border-b ${type === 'error' ? 'bg-destructive/5' : ''}"><span class="justify-self-end mr-1 text-xs tabular-nums text-muted-foreground">${i + 1}</span><time class="text-xs tabular-nums text-muted-foreground">14:0${Math.floor(i / 3)}:${String(12 + i * 5).padStart(2, '0')}</time><span class="justify-self-start rounded px-1.5 text-[10px] leading-4 font-semibold uppercase tracking-wide ${LOG_BADGE[type]}">${type === 'warning' ? 'warn' : type}</span><span class="min-w-0 break-words text-[13px] leading-5">${esc(payload)}</span></div>`).join('');

  /* ---------- Настройки (pages/settings.tsx, components/settings/ui.tsx и sections/*, с 1.7) ---------- */
  const select = (val, key, opts = '', w = '') => `<button type="button" role="combobox" data-select="${key}"${opts ? ` data-opts="${opts}"` : ''} data-slot="select-trigger" data-size="sm" data-state="closed" class="border-stroke [&_svg:not([class*='text-'])]:text-muted-foreground flex ${w || 'w-fit'} items-center justify-between gap-2 rounded-xl border bg-card/50 backdrop-blur-xl px-3 py-2 text-sm whitespace-nowrap transition-[color,box-shadow] outline-none data-[size=sm]:h-8 cursor-pointer"><span data-slot="select-value">${val}</span>${svg(LUCIDE.chevron, 'size-4 opacity-50')}</button>`;
  const BTN = {
    default: 'bg-primary text-primary-foreground hover:bg-primary/90',
    outline: 'border border-stroke bg-card/50 backdrop-blur-xl hover:bg-accent/50 text-foreground',
    destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
    secondary: 'bg-accent/50 text-foreground hover:bg-accent/80',
    ghost: 'hover:bg-accent/50 text-foreground'
  };
  const BTN_SIZE = { default: 'h-9 px-4 py-2 has-[>svg]:px-3', sm: 'h-8 gap-1.5 px-3 has-[>svg]:px-2.5', xs: 'h-6 gap-1 px-2 text-xs has-[>svg]:px-1.5', icon: 'size-9', 'icon-sm': 'size-8 p-1 bg-clip-content' };
  const button = (variant, label, act, size = 'sm', extra = '') => `<button data-act="${act}" data-slot="button" data-variant="${variant}" data-size="${size}" class="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-stroke ${BTN[variant]} ${/(^| )size-/.test(extra) ? BTN_SIZE[size].replace(/size-\d+ ?/, '') : BTN_SIZE[size]} cursor-pointer ${extra}">${label}</button>`;
  // components/ui/switch.tsx с 1.7: серая дорожка, включённый - цвет --switch-on, ручка - --switch-knob. С 1.7.5
  // ручка во всю высоту дорожки, зазор вокруг неё - прозрачная рамка 2px
  const sw = (on, key) => `<button type="button" role="switch" aria-checked="${on}" data-switch="${key}" data-state="${on ? 'checked' : 'unchecked'}" data-slot="switch" data-size="default" class="peer group/switch inline-flex shrink-0 items-center rounded-full outline-hidden transition-colors duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-50 data-[state=unchecked]:bg-muted-foreground/50 enabled:hover:data-[state=unchecked]:bg-muted-foreground/62 dark:data-[state=unchecked]:bg-foreground/22 dark:enabled:hover:data-[state=unchecked]:bg-foreground/30 data-[state=checked]:bg-switch-on enabled:hover:data-[state=checked]:bg-switch-on-hover focus-visible:outline-2! focus-visible:outline-solid! focus-visible:outline-offset-2 focus-visible:outline-foreground! data-[size=default]:h-6 data-[size=default]:w-10 data-[size=sm]:h-4 data-[size=sm]:w-7 cursor-pointer"><span data-slot="switch-thumb" data-state="${on ? 'checked' : 'unchecked'}" class="pointer-events-none block rounded-full bg-switch-knob transition-[translate,scale] duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none border-2 border-transparent bg-clip-padding drop-shadow-[0_1px_1.5px_var(--switch-knob-shadow)] group-data-[size=default]/switch:size-6 group-data-[size=sm]/switch:size-4 data-[state=checked]:group-data-[size=default]/switch:translate-x-4 data-[state=checked]:group-data-[size=sm]/switch:translate-x-3 group-enabled/switch:group-active/switch:scale-[0.875]"></span></button>`;
  const segmented = (key, value, options) => `<div role="radiogroup" data-seg="${key}" aria-orientation="horizontal" class="inline-flex h-8 items-center rounded-lg bg-card/50 p-1 inset-ring inset-ring-stroke backdrop-blur-xl">${options.map(([v, l]) => `<button type="button" role="radio" data-seg-opt="${v}" aria-checked="${v === value}" data-state="${v === value ? 'checked' : 'unchecked'}" class="relative inline-flex h-full cursor-pointer items-center justify-center gap-1 rounded-sm border border-transparent px-2.5 text-xs font-medium whitespace-nowrap text-muted-foreground outline-none transition-all duration-200 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:text-muted-foreground data-[state=checked]:border-stroke-power-on/50 data-[state=checked]:bg-gradient-to-br data-[state=checked]:from-gradient-start-power-on/15 data-[state=checked]:to-gradient-end-power-on/15 data-[state=checked]:text-foreground data-[state=checked]:shadow-sm">${l}</button>`).join('')}</div>`;
  const numberInput = (val, unit, w = 'w-28') => `<div data-slot="input-group" role="group" class="group/input-group border-stroke relative flex items-center rounded-xl border bg-card/50 backdrop-blur-xl transition-[color,box-shadow] outline-none min-w-0 has-[>[data-align=inline-end]]:[&>input]:pr-2 h-8 ${w}"><input data-slot="input-group-control" inputmode="numeric" value="${val}" class="file:text-foreground placeholder:text-muted-foreground border-stroke h-9 w-full min-w-0 border px-3 py-1 text-base transition-[color,box-shadow] outline-none md:text-sm flex-1 rounded-none border-0 bg-transparent backdrop-blur-none shadow-none focus-visible:ring-0 dark:bg-transparent tabular-nums">${unit ? `<div role="group" data-slot="input-group-addon" data-align="inline-end" class="text-muted-foreground flex h-auto cursor-text items-center justify-center gap-2 py-1.5 text-sm font-medium select-none order-last pr-3"><span class="text-muted-foreground flex items-center gap-2 text-sm">${unit}</span></div>` : ''}</div>`;
  const BADGE = 'inline-flex h-5 items-center gap-1 rounded-md border px-1.5 text-[11px] leading-none font-medium whitespace-nowrap';
  const profileBadge = `<span class="${BADGE} border-stroke text-muted-foreground" title="Значение взято из профиля. Измените его, чтобы задать своё">из профиля</span>`;
  const statusBadge = (tone, text) => `<span class="${BADGE} gap-1.5 ${{ success: 'border-success/40 bg-success/10 text-success', muted: 'border-stroke text-muted-foreground', warning: 'border-warning/40 bg-warning/10 text-warning' }[tone]}"><span aria-hidden="true" class="size-1.5 rounded-full ${{ success: 'bg-success', muted: 'bg-muted-foreground', warning: 'bg-warning' }[tone]}"></span>${text}</span>`;

  // Строки: в «колодце» (зависимые настройки под строкой) - компактнее и без жирной подписи
  const sRow = (label, control = '', { desc = '', badges = '', well = false, nested = '', id = '' } = {}) => `<div><div class="flex items-center gap-4 ${well ? 'min-h-11 px-3.5 py-2.5' : 'min-h-13 px-4 py-3'}"><div class="min-w-0 flex-1"><div class="flex flex-wrap items-center gap-x-2 gap-y-1">${id ? `<label for="${id}" class="cursor-pointer text-sm leading-5${well ? '' : ' font-medium'}">${label}</label>` : `<span class="text-sm leading-5${well ? '' : ' font-medium'}">${label}</span>`}${badges}</div>${desc ? `<div class="mt-0.5 text-[13px] leading-[18px] text-muted-foreground text-pretty">${desc}</div>` : ''}</div>${control ? `<div class="flex shrink-0 items-center gap-2">${control}</div>` : ''}</div>${nested}</div>`;
  const swRow = (label, on, key, opts = {}) => sRow(label, sw(on, key), { ...opts, id: `sw-${key}`, nested: on && opts.children ? well(opts.children) : '' });
  const well = (rows) => `<div class="overflow-hidden"><div class="px-3 pb-3"><div class="divide-y divide-black/[0.06] dark:divide-white/[0.07] overflow-hidden rounded-lg border border-black/[0.06] bg-black/[0.04] dark:border-white/[0.06] dark:bg-black/25">${rows}</div></div></div>`;
  const group = (rows, title = '', desc = '') => `<section class="flex flex-col gap-2">${title || desc ? `<div class="px-1">${title ? `<h3 class="text-[13px] font-medium text-muted-foreground">${title}</h3>` : ''}${desc ? `<p class="text-xs text-muted-foreground">${desc}</p>` : ''}</div>` : ''}<div class="divide-y divide-border overflow-hidden rounded-xl border border-stroke bg-card/50 shadow-sm backdrop-blur-xl">${rows}</div></section>`;
  const toggleCard = (key, title, desc, on, rows) => `<section aria-labelledby="${key}-title" class="divide-y divide-border overflow-hidden rounded-xl border border-stroke bg-card/50 shadow-sm backdrop-blur-xl"><div class="flex items-center gap-4 px-4 py-4"><div class="min-w-0 flex-1"><label id="${key}-title" for="sw-${key}" class="cursor-pointer text-base leading-6 font-semibold">${title}</label><p class="mt-0.5 text-[13px] leading-[18px] text-muted-foreground text-pretty">${desc}</p></div>${sw(on, key)}</div>${rows}</section>`;
  const section = (title, body) => `<div class="flex flex-col gap-6 pb-12"><h2 class="px-1 text-xl font-semibold tracking-tight">${title}</h2>${body}</div>`;
  const listRow = (label, summary, desc = '') => sRow(label, `<span class="max-w-44 truncate text-sm text-muted-foreground">${summary}</span>${button('outline', 'Изменить', 'list-edit')}`, { desc });

  // Тема - карточки-окошки (sections/interface.tsx, ThemePicker)
  const miniWindow = (dark, cls = '') => {
    const surface = dark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.75)';
    return `<div class="flex h-full w-full gap-1 p-1.5 ${cls}" style="background-color:${dark ? '#080F16' : '#C5D4F1'}"><div class="w-3 rounded-sm" style="background-color:${surface}"></div><div class="flex flex-1 flex-col gap-1">${[0.9, 0.7, 0.8].map((w) => `<div class="h-2.5 rounded-sm" style="width:${w * 100}%;background-color:${surface}"></div>`).join('')}<div class="mt-auto flex justify-end"><div class="h-2 w-4 rounded-full bg-gradient-to-r from-gradient-start-power-on to-gradient-end-power-on"></div></div></div></div>`;
  };
  const themePicker = () => `<div role="radiogroup" aria-label="Тема" class="grid grid-cols-3 gap-3 p-3">${[['system', 'Как в системе'], ['light', 'Светлая'], ['dark', 'Тёмная']].map(([k, l]) => `<button type="button" role="radio" data-theme-tab="${k}" data-state="${k === (state.dark ? 'dark' : 'light') ? 'checked' : 'unchecked'}" class="group flex cursor-pointer flex-col gap-2 rounded-lg p-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/60"><div class="relative aspect-[16/10] w-full overflow-hidden rounded-md border-2 border-stroke transition-colors group-hover:border-muted-foreground/50 group-data-[state=checked]:border-stroke-power-on">${k === 'system' ? `<div class="flex h-full">${miniWindow(false, 'w-1/2 overflow-hidden')}${miniWindow(true, 'w-1/2 overflow-hidden')}</div>` : miniWindow(k === 'dark')}</div><span class="px-0.5 text-[13px] text-muted-foreground group-data-[state=checked]:font-medium group-data-[state=checked]:text-foreground">${l}</span></button>`).join('')}</div>`;

  const SECTIONS = {
    connection: ['Подключение', 'plug', () => section('Подключение', [
      group([
        sRow('Основной способ', segmented('main-mode', 'tun', [['tun', 'TUN'], ['sysproxy', 'Системный прокси']]), { desc: 'Включается кнопкой на главном экране' }),
        swRow('Останавливать ядро без сети', true, 'network-detection', { desc: 'И запускать снова, когда сеть вернётся', children:
          sRow('Проверять сеть каждые', numberInput(10, 'с'), { well: true }) + listRow('Игнорировать адаптеры', 'VMware, vEthernet').replace('min-h-13 px-4 py-3', 'min-h-11 px-3.5 py-2.5').replace(' font-medium">Игнорировать', '">Игнорировать') })
      ].join('')),
      `<div class="flex flex-col gap-2"><div class="px-1"><h3 class="text-[13px] font-medium text-muted-foreground">Способы подключения</h3></div><div class="flex flex-col gap-3">`
        + toggleCard('tun', 'TUN', 'Весь трафик системы, включая игры и терминал', true,
          swRow('Менять системный DNS', true, 'sysdns', { desc: 'Пока TUN включён, ставить 1.1.1.1, чтобы запросы шли через TUN' })
          + sRow('Правила брандмауэра', button('outline', 'Пересоздать', 'firewall'), { desc: 'Если TUN включён, а трафик не идёт' }))
        + toggleCard('sysproxy', 'Системный прокси', 'Браузеры и приложения, которые его учитывают', false,
          swRow('Прописывать прокси в системе', true, 'write-sysproxy')
          + sRow('Что проксировать', segmented('proxy-what', 'all', [['all', 'Всё, кроме исключений'], ['pac', 'PAC-скрипт']]))
          + listRow('Исключения', '24 адреса'))
        + '</div></div>'
    ].join(''))],
    general: ['Основные', 'sliders', () => section('Основные', [
      group(sRow('Язык', select('Русский', 'lang', 'Русский|English', 'w-40')) + swRow('Проверять обновления автоматически', true, 'updates')),
      group(swRow('Запускать при входе в систему', true, 'autostart') + swRow('Запускать без окна', false, 'silent'), 'Запуск'),
      group(swRow('Облегчённый режим', true, 'lightweight', { desc: 'Освобождать память, когда окно закрыто', children:
        sRow('Что оставить', select('Ядро и трей', 'keep', 'Только ядро|Ядро и трей|Ядро и полное меню', 'w-52'), { well: true }) + sRow('Включать через', numberInput(30, 'с'), { well: true }) }), 'Работа в фоне')
    ].join(''))],
    interface: ['Интерфейс', 'palette', () => section('Интерфейс', [
      group(themePicker(), 'Тема'),
      group(swRow('Иконка в трее', true, 'tray', { children:
        sRow('Левая кнопка', select('Показать или скрыть окно', 'tray-left', 'Открыть меню|Показать или скрыть окно|Подключиться или отключиться', 'w-68'), { well: true })
        + sRow('Правая кнопка', select('Открыть меню', 'tray-right', 'Открыть меню|Показать или скрыть окно|Подключиться или отключиться', 'w-68'), { well: true })
        + sRow('Меню', segmented('tray-menu', 'extended', [['extended', 'Расширенное'], ['system', 'Системное']]), { well: true, desc: 'С группами прокси и задержками' })
        + swRow('Показывать текущий сервер', true, 'tray-node', { well: true }).replace(' font-medium">', '">') }), 'Трей')
    ].join(''))],
    shortcuts: ['Горячие клавиши', 'keyboard', () => section('Горячие клавиши', group(
      sRow('Показать или скрыть окно', button('outline', 'Ctrl+Shift+K', 'shortcut', 'sm', 'font-mono')) + sRow('TUN', button('outline', 'Не задано', 'shortcut')) + sRow('Системный прокси', button('outline', 'Не задано', 'shortcut')),
      'Включить или выключить', 'Работают, даже когда окно скрыто. Esc отменяет ввод, Backspace удаляет сочетание'))],
    core: ['Ядро', 'cpu', () => section('Ядро', [
      group(sRow('Ядро Mihomo', `${statusBadge('success', 'Работает')}${button('outline', 'Перезапустить', 'core-restart')}`, { desc: 'v1.19.35' }) + sRow('Уровень логов', select('info', 'loglevel', 'silent|error|warning|info|debug', 'w-32'), { badges: profileBadge })),
      group(sRow('Права ядра', segmented('core-rights', 'service', [['service', 'Служба'], ['elevated', 'Администратор'], ['user', 'Обычные']])) + sRow('Служба Koala Clash', statusBadge('success', 'Установлена')), 'Запуск ядра'),
      group(sRow('Сбросить настройки ядра', button('destructive', 'Сбросить', 'core-reset')), 'Опасная зона').replace('text-[13px] font-medium text-muted-foreground">Опасная', 'text-[13px] font-medium text-muted-foreground text-destructive">Опасная').replace('border border-stroke bg-card/50 shadow-sm backdrop-blur-xl">', 'border border-stroke bg-card/50 shadow-sm backdrop-blur-xl border-destructive/40">')
    ].join(''))],
    ports: ['Порты и доступ', 'network', () => section('Порты и доступ', group(
      sRow('Смешанный порт', numberInput(7890, ''), { badges: profileBadge }) + swRow('Разрешить подключения из локальной сети', false, 'lan') + swRow('IPv6', false, 'ipv6')))],
    advanced: ['Дополнительно', 'wrench', () => section('Дополнительно', group(
      sRow('Тестовый URL', `<input data-slot="input" value="https://www.gstatic.com/generate_204" class="file:text-foreground placeholder:text-muted-foreground border-stroke h-8 w-64 min-w-0 rounded-xl border bg-card/50 backdrop-blur-xl px-3 py-1 text-base transition-[color,box-shadow] outline-none md:text-sm">`) + sRow('Таймаут проверки задержки', numberInput(5000, 'мс')) + sRow('Свой CSS', `${button('outline', 'Изменить', 'css')}`)))],
// settings/sections/about.tsx
    about: ['О программе', 'info', () => section('О программе', `<div class="flex flex-col gap-4 rounded-xl border border-stroke bg-card/50 p-5 shadow-sm backdrop-blur-xl"><div class="flex items-center gap-4"><div class="size-14 shrink-0 rounded-2xl bg-gradient-to-br from-gradient-start-power-on to-gradient-end-power-on"></div><div class="min-w-0 flex-1"><div class="text-lg leading-6 font-semibold">Koala Clash</div><div class="text-[13px] text-muted-foreground tabular-nums select-text">Версия 1.7.5 · mihomo 1.19.35</div><div aria-live="polite" class="mt-0.5 h-4 text-xs text-muted-foreground"></div></div></div><div class="flex flex-wrap gap-2">${button('default', `${svg('<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>')}Проверить обновления`, 'update')}${button('outline', `${svg('<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>')}Обучение`, 'tour')}${button('ghost', `${svg(EXTERNAL)}GitHub`, 'github')}</div></div>`)]
  };
  const NAV_GROUPS = { main: ['connection', 'general', 'interface', 'shortcuts'], expert: ['core', 'ports', 'advanced'], footer: ['about'] };
  const NAV_SVG = {
    plug: '<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>',
    sliders: '<path d="M10 5H3"/><path d="M12 19H3"/><path d="M14 3v4"/><path d="M16 17v4"/><path d="M21 12h-9"/><path d="M21 19h-5"/><path d="M21 5h-7"/><path d="M8 10v4"/><path d="M8 12H3"/>',
    palette: '<circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
    keyboard: '<path d="M10 8h.01"/><path d="M12 12h.01"/><path d="M14 8h.01"/><path d="M16 12h.01"/><path d="M18 8h.01"/><path d="M6 8h.01"/><path d="M7 16h10"/><path d="M8 12h.01"/><rect width="20" height="16" x="2" y="4" rx="2"/>',
    cpu: '<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2"/>',
    network: '<rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/><path d="M12 12V8"/>',
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>'
  };
  let settingsSection = 'connection';
  function renderSettings() {
    const item = (id) => {
      const [label, icon] = SECTIONS[id], active = id === settingsSection;
      return `<button type="button" data-settings-nav="${id}"${active ? ' aria-current="page"' : ''} class="flex h-8 w-full shrink-0 cursor-pointer items-center gap-2.5 rounded-lg border px-2.5 text-sm outline-none transition-colors duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60 ${active ? 'border-stroke-power-on/50 bg-gradient-to-br from-gradient-start-power-on/15 to-gradient-end-power-on/15 font-medium text-foreground shadow-sm hover:bg-transparent' : 'border-transparent text-muted-foreground hover:bg-accent/50'}">${svg(NAV_SVG[icon], 'size-4 shrink-0')}<span class="truncate">${label}</span></button>`;
    };
    $('settingsBody').innerHTML = `<nav aria-label="Разделы настроек" class="flex shrink-0 flex-col gap-0.5 overflow-y-auto pb-2 pl-2 custom-scrollbar w-48">${NAV_GROUPS.main.map(item).join('')}<div class="mt-4 mb-1 shrink-0 px-2.5 text-xs font-medium text-muted-foreground">Для опытных</div>${NAV_GROUPS.expert.map(item).join('')}<div class="mt-auto pt-3">${NAV_GROUPS.footer.map(item).join('')}</div></nav><div class="min-w-0 flex-1 overflow-y-auto custom-scrollbar" id="settingsScroll"><div class="mx-auto max-w-[680px] px-5 pt-1">${SECTIONS[settingsSection][2]()}</div></div>`;
  }
  renderSettings();

  $('settingsBody').addEventListener('click', (e) => {
    const nav = e.target.closest('[data-settings-nav]');
    if (nav) { settingsSection = nav.dataset.settingsNav; renderSettings(); replay(); return; }
    const t = e.target.closest('[data-theme-tab]');
    if (t) {
      const k = t.dataset.themeTab;
      setDark(k === 'system' ? window.matchMedia('(prefers-color-scheme: dark)').matches : k === 'dark');
      document.querySelectorAll('[data-theme-tab]').forEach((x) => x.dataset.state = x === t ? 'checked' : 'unchecked');
      return;
    }
    const s = e.target.closest('[data-switch]');
    if (s) {
      const on = s.dataset.state !== 'checked';
      s.dataset.state = on ? 'checked' : 'unchecked';
      s.setAttribute('aria-checked', String(on));
      s.firstElementChild.dataset.state = s.dataset.state;
      return;
    }
    const opt = e.target.closest('[data-seg-opt]');
    if (opt) {
      opt.parentElement.querySelectorAll('[data-seg-opt]').forEach((o) => { const on = o === opt; o.dataset.state = on ? 'checked' : 'unchecked'; o.setAttribute('aria-checked', String(on)); });
      return;
    }
    const sel = e.target.closest('[data-select]');
    if (sel) { openSelect(sel); }
  });

  /* ---------- Правила (pages/rules.tsx, components/rules/*, с 1.7) ----------
     Одна панель со строками «что - условие - куда», внизу «Всё остальное» (MATCH). Карандаш в шапке
     открывает редактор: свои правила сверху, их можно перетаскивать и править в боковой панели */
  const RULE_COLS = 'grid-cols-[minmax(0,1fr)_9rem]';
  const RULE_ICONS = {
    direct: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    reject: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    grip: '<circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/>',
    trash: '<path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    off: '<path d="M18.36 6.64A9 9 0 0 1 20.77 15"/><path d="M6.16 6.16a9 9 0 1 0 12.68 12.68"/><path d="M12 2v4"/><path d="m2 2 20 20"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/>',
    code: '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>'
  };
  // Название группы с эмодзи в начале («🚀 VPN», «🇳🇱 Амстердам»): эмодзи - в колонку значка, остальное - в имя
  const leadEmoji = (name) => {
    const first = [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(name)][0]?.segment;
    if (!first || !/\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(first)) return null;
    const rest = name.slice(first.length).trim();
    return rest ? { emoji: first, rest } : null;
  };
  const targetLabel = (kind, label, extra = '') => {
    const em = kind === 'proxy' ? leadEmoji(label) : null;
    const mark = kind === 'direct' ? svg(RULE_ICONS.direct, 'size-4 text-muted-foreground') : kind === 'reject' ? svg(RULE_ICONS.reject, 'size-4 text-destructive')
      : em ? `<span class="text-[15px] leading-none">${em.emoji}</span>` : svg(RULE_ICONS.shield, 'size-4 text-muted-foreground');
    return `<span class="flex min-w-0 items-center gap-1.5 text-sm justify-end${kind === 'direct' ? ' text-muted-foreground' : ''} ${extra}"><span class="flex w-5 shrink-0 items-center justify-center">${mark}</span><span class="truncate" title="${esc(label)}">${esc(em ? em.rest : label)}</span></span>`;
  };
  const RULES = [
    ['youtube.com', 'Домен и поддомены', 'proxy', '🎬 YouTube'], ['googlevideo.com', 'Домен и поддомены', 'proxy', '🎬 YouTube'],
    ['netflix.com', 'Домен и поддомены', 'proxy', '🇳🇱 Нидерланды · Амстердам'], ['spotify', 'Слово в домене', 'proxy', '🚀 Выбор сервера'],
    ['discord', 'Категория сайтов', 'proxy', '🚀 Выбор сервера'], ['Россия', 'IP-адреса страны', 'direct', 'Напрямую'],
    ['gosuslugi.ru', 'Домен и поддомены', 'direct', 'Напрямую'], ['Локальные сети', 'Диапазон IP', 'direct', 'Напрямую'],
    ['steam.exe', 'Приложение', 'direct', 'Напрямую'], ['category-ads-all', 'Категория сайтов', 'reject', 'Блокируется']
  ];
  const OWN_RULES = [['chatgpt.com', 'Домен и поддомены', 'proxy', '🚀 Выбор сервера'], ['openai.com', 'Домен и поддомены', 'proxy', '🚀 Выбор сервера']];
  const FALLBACK = ['proxy', '🌍 Остальной трафик'];
  const notice = (text, act, label) => `<div role="status" class="mx-2 mb-2 flex shrink-0 items-center gap-2 rounded-lg border border-warning/40 bg-warning/10 px-3 py-2 text-sm">${svg('<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>', 'size-4 shrink-0 text-warning')}<span class="min-w-0 flex-1">${text}</span>${button('outline', label, act, 'xs')}</div>`;
  const filterBox = (search) => `<div data-slot="input-group" role="group" class="group/input-group border-stroke relative flex w-full items-center rounded-xl border bg-card/50 backdrop-blur-xl transition-[color,box-shadow] outline-none min-w-0 has-[>[data-align=inline-start]]:[&>input]:pl-2 h-8${search ? ' max-w-60 flex-1' : ''}">${search ? `<div role="group" data-slot="input-group-addon" data-align="inline-start" class="text-muted-foreground flex h-auto cursor-text items-center justify-center gap-2 py-1.5 text-sm font-medium select-none order-first pl-3">${svg(RULE_ICONS.search, 'size-4 text-muted-foreground')}</div>` : ''}<input data-slot="input-group-control" placeholder="Фильтр" class="file:text-foreground placeholder:text-muted-foreground border-stroke w-full min-w-0 border px-3 py-1 transition-[color,box-shadow] outline-none flex-1 rounded-none border-0 bg-transparent backdrop-blur-none shadow-none focus-visible:ring-0 dark:bg-transparent h-8 text-sm"></div>`;
  const fallbackRow = (grid, pad) => `<div title="Если не подошло ни одно правило выше" style="padding-right: calc(0.75rem + 10px)" class="${grid} h-11 shrink-0 items-center gap-x-3 border-t border-stroke bg-card/40 px-3">${pad ? '<span></span>' : ''}<span class="truncate text-sm font-medium">Всё остальное</span>${targetLabel(...FALLBACK)}${pad ? '<span></span>' : ''}</div>`;

  let rulesEditing = false, rulesPanel = null; // null - панель закрыта, -1 - новое правило, n - своё правило n
  const ruleOff = new Set([7]);
  function renderRules() {
    if (!rulesEditing) {
      $('rulesBody').innerHTML = notice('Часть своих правил не работает', 'rules-fix', 'Исправить')
        + `<div class="flex shrink-0 px-2 pb-2">${filterBox(false)}</div>`
        + `<div class="mx-2 mb-2 flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-stroke bg-card/50 shadow-sm backdrop-blur-xl"><div class="min-h-0 flex-1"><div data-virtuoso-scroller="true" class="custom-scrollbar [scrollbar-gutter:stable]" style="height:100%;overflow-y:auto;position:relative"><div data-viewport-type="element" style="width:100%;height:100%;position:absolute;top:0"><div data-testid="virtuoso-item-list">`
        + [...OWN_RULES, ...RULES].map(([value, cond, kind, target], i) => `<div data-index="${i}" data-item-index="${i}"><div class="grid h-11 items-center gap-x-3 px-3 ${RULE_COLS}${i ? ' border-t border-border/60' : ''}"><div class="flex min-w-0 flex-col"><span class="truncate text-sm" title="${esc(value)}">${esc(value)}</span><span class="truncate text-xs text-muted-foreground">${cond}</span></div>${targetLabel(kind, target)}</div></div>`).join('')
        + `</div></div></div></div>${fallbackRow(`grid ${RULE_COLS}`, false)}</div>`;
      return;
    }
    const EDIT = 'grid grid-cols-[1rem_minmax(0,1fr)_9rem_2rem] items-center gap-x-3';
    const row = ([value, cond, kind, target], i, own) => {
      const off = !own && ruleOff.has(i), sel = own && rulesPanel === i;
      const act = own ? ['Удалить', RULE_ICONS.trash, 'hover:text-destructive text-muted-foreground opacity-0 group-hover:opacity-100 focus-visible:opacity-100']
        : off ? ['Вернуть', RULE_ICONS.undo, 'hover:text-foreground text-foreground'] : ['Отключить', RULE_ICONS.off, 'hover:text-foreground text-muted-foreground opacity-0 group-hover:opacity-100 focus-visible:opacity-100'];
      return `<div${own ? ` role="button" tabindex="0" aria-pressed="${sel}" data-own-rule="${i}"` : ''} class="${EDIT} group relative h-11 px-3 outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-inset${own || i ? ' border-t border-border/60' : ''}${own ? ' cursor-pointer hover:bg-accent/30' : ''}${sel ? ' bg-accent/60 hover:bg-accent/60' : ''}">`
        + (own ? '<span class="absolute inset-y-2 left-0 w-0.5 rounded-full bg-success dark:bg-stroke-power-on" aria-hidden="true"></span>' : '')
        + `<span class="flex justify-center">${own ? `<button type="button" aria-label="Перетащить" class="cursor-grab touch-none rounded text-muted-foreground outline-none hover:text-foreground focus-visible:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60 active:cursor-grabbing">${svg(RULE_ICONS.grip, 'size-4')}</button>` : ''}</span>`
        + `<span class="flex min-w-0 flex-col"><span class="truncate text-sm${off ? ' text-muted-foreground line-through decoration-muted-foreground/60' : ''}" title="${esc(value)}">${esc(value)}</span><span class="truncate text-xs text-muted-foreground${off ? ' opacity-60' : ''}">${off ? 'Отключено' : cond}</span></span>`
        + targetLabel(kind, target, off ? 'opacity-40' : '')
        + `<span class="flex justify-end">${button('ghost', svg(act[1]), own ? 'rule-del' : 'rule-off', 'icon-sm', `size-7 ${act[2]}`).replace('data-act=', `data-rule="${i}" title="${act[0]}" aria-label="${act[0]}" data-act=`)}</span></div>`;
    };
    const scope = (v, l, n, on) => `<button type="button" role="radio" data-state="${on ? 'checked' : 'unchecked'}" aria-checked="${on}" class="inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-sm border border-transparent px-2 text-xs font-medium whitespace-nowrap text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60 data-[state=checked]:border-stroke data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-sm">${l}<span class="font-normal text-muted-foreground tabular-nums">${n}</span></button>`;
    const field = (label, control) => `<div class="flex flex-col gap-1.5"><span class="text-xs text-muted-foreground">${label}</span>${control}</div>`;
    const panelSeg = (opts, value) => `<div role="radiogroup" class="flex h-8 gap-1 rounded-lg border border-stroke bg-card/50 p-1 backdrop-blur-xl">${opts.map(([v, l]) => `<button type="button" role="radio" data-seg-opt="${v}" data-state="${v === value ? 'checked' : 'unchecked'}" aria-checked="${v === value}" class="inline-flex h-full min-w-0 flex-auto cursor-pointer items-center justify-center rounded-md border border-transparent px-2 text-xs font-medium whitespace-nowrap text-muted-foreground outline-none transition-colors duration-200 hover:text-foreground motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-ring/60 data-[state=checked]:border-stroke-power-on/50 data-[state=checked]:bg-gradient-to-br data-[state=checked]:from-gradient-start-power-on/15 data-[state=checked]:to-gradient-end-power-on/15 data-[state=checked]:text-foreground data-[state=checked]:shadow-sm"><span class="truncate">${l}</span></button>`).join('')}</div>`;
    const editing = rulesPanel !== null && rulesPanel >= 0 ? OWN_RULES[rulesPanel] : null;
    const panel = rulesPanel === null ? '' : `<aside aria-label="${editing ? 'Правило' : 'Новое правило'}" class="flex w-72 shrink-0 flex-col overflow-hidden rounded-xl border border-stroke bg-card/50 shadow-sm backdrop-blur-xl"><div class="flex items-center gap-2 px-3 pt-2.5 pb-1"><h3 class="text-sm font-medium">${editing ? 'Правило' : 'Новое правило'}</h3>${button('ghost', svg(LUCIDE.x), 'rule-panel-close', 'icon-sm', 'ml-auto size-6')}</div>`
      + `<div class="custom-scrollbar flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-3 pt-1 pb-3">`
      + field('Условие', select('Домен и поддомены', 'rule-cond', 'Домен и поддомены|Домен|Слово в домене|Категория сайтов|Приложение', 'w-full'))
      + field('Значение', `<input data-slot="input" value="${esc(editing ? editing[0] : '')}" placeholder="example.com" class="file:text-foreground placeholder:text-muted-foreground border-stroke h-9 w-full min-w-0 rounded-xl border bg-card/50 backdrop-blur-xl px-3 py-1 text-base transition-[color,box-shadow] outline-none md:text-sm font-mono"><p class="text-xs text-muted-foreground">Сам домен и все его поддомены</p>`)
      + field('Куда', panelSeg([['proxy', 'Прокси'], ['direct', 'Напрямую'], ['reject', 'Блокировать']], 'proxy') + select('🚀 Выбор сервера', 'rule-target', '🚀 Выбор сервера|🎬 YouTube|🌍 Остальной трафик', 'w-full'))
      + (editing ? '' : field('Где в списке', panelSeg([['start', 'В начало'], ['end', 'В конец']], 'start')))
      + `</div><div class="flex justify-end border-t border-border/60 px-3 py-2.5">${button('secondary', editing ? 'Готово' : 'Добавить', 'rule-panel-close')}</div></aside>`;
    $('rulesBody').innerHTML = `<div class="flex shrink-0 items-center gap-2 px-2 pb-2">${filterBox(true)}<div role="radiogroup" aria-label="Какие правила показать" class="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-foreground/5 p-1 inset-ring inset-ring-stroke">${scope('all', 'Все', OWN_RULES.length + RULES.length + 1, true)}${scope('own', 'Мои', OWN_RULES.length, false)}</div>${button('outline', `${svg(LUCIDE.plus)}Добавить`, 'rule-add', 'sm', 'ml-auto')}</div>`
      + `<div class="mx-2 mb-2 flex min-h-0 flex-1 gap-2"><div class="flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-stroke bg-card/50 shadow-sm backdrop-blur-xl"><div class="custom-scrollbar min-h-0 flex-1 overflow-y-auto [scrollbar-gutter:stable]">`
      + OWN_RULES.map((r, i) => row(r, i, true)).join('').replace('border-t border-border/60', '') + RULES.map((r, i) => row(r, i, false)).join('')
      + `</div>${fallbackRow(EDIT, true)}</div>${panel}</div>`;
  }
  // Кнопки в шапке: у просмотра - правка и ресурсы, у редактора - YAML и «Закрыть»
  function rulesHeader() {
    const ghostIcon = (d, tip, act) => `<button data-act="${act}" data-tip="${tip}" aria-label="${tip}" data-slot="button" data-variant="ghost" data-size="icon-sm" class="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all outline-none hover:bg-accent/50 text-foreground size-8 p-1 bg-clip-content app-nodrag cursor-pointer">${svg(d)}</button>`;
    $('hdrRules').innerHTML = state.page !== 'rules' ? '' : rulesEditing
      ? `${button('ghost', `${svg(RULE_ICONS.code)}YAML-редактор`, 'rules-yaml', 'sm', 'app-nodrag')}${button('outline', 'Закрыть', 'rules-close', 'sm', 'app-nodrag')}`
      : `${ghostIcon(LUCIDE.pencil, 'Редактировать правила', 'rules-edit')}${ghostIcon(RULE_ICONS.database, 'Ресурсы', 'resources')}`;
    $('pageTitle').innerHTML = state.page === 'rules' && rulesEditing ? 'Правила<span class="ml-1 truncate text-sm text-muted-foreground">Koala VPN · Premium</span>' : esc(PAGES[state.page]);
  }
  renderRules();
  $('rulesBody').addEventListener('click', (e) => {
    const own = e.target.closest('[data-own-rule]');
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'rule-off') { const n = +e.target.closest('[data-rule]').dataset.rule; ruleOff.has(n) ? ruleOff.delete(n) : ruleOff.add(n); renderRules(); return; }
    if (act === 'rule-del') { toast('Правило удалено', 'info'); return; }
    if (act === 'rule-add') { rulesPanel = -1; renderRules(); return; }
    if (act === 'rule-panel-close') { rulesPanel = null; renderRules(); return; }
    if (act === 'rules-fix') { rulesEditing = true; renderRules(); rulesHeader(); return; }
    if (own) { rulesPanel = +own.dataset.ownRule; renderRules(); return; }
    const opt = e.target.closest('[data-seg-opt]');
    if (opt) { opt.parentElement.querySelectorAll('[data-seg-opt]').forEach((o) => { o.dataset.state = o === opt ? 'checked' : 'unchecked'; }); return; }
    const sel = e.target.closest('[data-select]');
    if (sel) openSelect(sel);
  });

  /* ---------- Порталы: подсказки, меню, тосты, диалоги ---------- */
  const portal = $('portal');
  let tipEl = null;
  function showTip(target) {
    const side = target.dataset.tipSide || 'bottom';
    // Подсказки пунктов меню видны только когда панель свёрнута (как в shadcn Sidebar)
    if (side === 'right' && state.sidebar) return;
    hideTip();
    const r = target.getBoundingClientRect();
    tipEl = document.createElement('div');
    tipEl.className = 'kt-pop';
    tipEl.innerHTML = `<div data-slot="tooltip-content" data-side="${side}" data-state="delayed-open" class="bg-foreground text-background animate-in fade-in-0 zoom-in-95 z-50 w-fit rounded-md px-3 py-1.5 text-xs text-balance relative">${esc(target.dataset.tip)}<svg class="bg-foreground fill-foreground z-50 size-2.5 rotate-45 rounded-[2px] absolute" style="display:block;${side === 'right' ? 'left:-4px;top:50%;margin-top:-5px' : 'top:-4px;left:50%;margin-left:-5px'}" width="10" height="5" viewBox="0 0 30 10"><polygon points="0,0 30,0 15,10"/></svg></div>`;
    portal.appendChild(tipEl);
    const tr = tipEl.firstElementChild.getBoundingClientRect();
    if (side === 'right') { tipEl.style.left = r.right + 10 + 'px'; tipEl.style.top = r.top + r.height / 2 - tr.height / 2 + 'px'; }
    else { tipEl.style.left = Math.max(6, Math.min(innerWidth - tr.width - 6, r.left + r.width / 2 - tr.width / 2)) + 'px'; tipEl.style.top = r.bottom + 8 + 'px'; }
  }
  function hideTip() { tipEl?.remove(); tipEl = null; }
  let tipTimer = 0;
  document.addEventListener('mouseover', (e) => {
    const t = e.target.closest('[data-tip]');
    clearTimeout(tipTimer);
    if (!t) { hideTip(); return; }
    tipTimer = setTimeout(() => showTip(t), 350);
  });
  document.addEventListener('mousedown', hideTip);

  let menuEl = null;
  function closePortals() {
    const box = menuEl?.querySelector('[data-slot=select-content], [data-slot=dropdown-menu-content]');
    if (box) {
      // Presence в Radix: список и меню с data-state="closed" убираются по концу своей анимации исчезновения.
      // У списка так с 1.7.5, раньше он закрывался по data-closing
      const el = menuEl;
      box.dataset.state = 'closed';
      box.style.pointerEvents = 'none';
      const done = () => el.remove();
      const name = getComputedStyle(box).animationName;
      if (!name || name === 'none') done();
      else { box.addEventListener('animationend', (e) => { if (e.target === box) done(); }); setTimeout(done, 600); }
    } else menuEl?.remove();
    menuEl = null;
    document.querySelectorAll('[data-select][data-state=open]').forEach((s) => s.dataset.state = 'closed');
  }
  const MENU_ITEM = 'focus:bg-accent/50 focus:text-foreground hover:bg-accent/50 [&_svg:not([class*=\'text-\'])]:text-foreground/60 relative flex cursor-default items-center gap-2 rounded-xl px-2.5 py-2 text-sm outline-hidden select-none transition-colors [&_svg]:shrink-0 [&_svg:not([class*=\'size-\'])]:size-4';
  function openMenu(anchor, items) {
    closePortals();
    const r = anchor.getBoundingClientRect();
    menuEl = document.createElement('div');
    menuEl.setAttribute('data-radix-popper-content-wrapper', '');
    menuEl.className = 'kt-pop';
    // Как DropdownMenuContent клиента 1.7.5 у «⋯»: align="end", sideOffset 4, переменные размера кнопки от Radix
    menuEl.innerHTML = `<div data-slot="dropdown-menu-content" role="menu" data-state="open" data-side="bottom" data-align="end" class="bg-card/50 backdrop-blur-xl text-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 z-50 min-w-[8rem] origin-(--radix-dropdown-menu-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-2xl border border-stroke p-1.5 shadow-lg" style="width:210px;--radix-dropdown-menu-trigger-width:${r.width}px;--radix-dropdown-menu-trigger-height:${r.height}px;--radix-dropdown-menu-content-transform-origin:100% 0px">${items.map((it) => it === '-' ? '<div role="separator" data-slot="dropdown-menu-separator" class="bg-stroke -mx-1 my-1 h-px"></div>' : `<div role="menuitem" data-item="${it.id}" data-slot="dropdown-menu-item" ${it.danger ? 'data-variant="destructive"' : ''} class="${MENU_ITEM} ${it.danger ? 'data-[variant=destructive]:text-destructive' : ''}">${it.icon ? svg(LUCIDE[it.icon], it.lucide ? `lucide lucide-${it.icon}` : '') : ''}${it.label}</div>`).join('')}</div>`;
    portal.appendChild(menuEl);
    const mw = 210;
    menuEl.style.left = Math.min(innerWidth - mw - 8, r.right - mw) + 'px';
    menuEl.style.top = r.bottom + 4 + 'px';
    menuEl.onclick = (e) => {
      const it = e.target.closest('[data-item]');
      if (!it) return;
      const item = items.find((x) => x.id === it.dataset.item);
      closePortals();
      item?.run?.();
    };
    menuEl.onmouseover = (e) => {
      menuEl.querySelectorAll('[data-highlighted]').forEach((x) => x.removeAttribute('data-highlighted'));
      e.target.closest('[data-item]')?.setAttribute('data-highlighted', '');
    };
  }
  function openSelect(trigger) {
    const opts = (trigger.dataset.opts || 'silent|error|warning|info|debug').split('|');
    const cur = trigger.querySelector('[data-slot=select-value]').textContent;
    closePortals();
    trigger.dataset.state = 'open';
    const r = trigger.getBoundingClientRect();
    menuEl = document.createElement('div');
    menuEl.setAttribute('data-radix-popper-content-wrapper', '');
    menuEl.className = 'kt-pop';
    // Как SelectContent клиента 1.7.5: position="popper", align="center", sideOffset 0 и translate-y-1 у
    // data-side=bottom, переменные размера кнопки от Radix
    menuEl.innerHTML = `<div data-slot="select-content" data-state="open" data-side="bottom" data-align="center" class="bg-card/50 backdrop-blur-xl text-foreground duration-150 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=closed]:pointer-events-none data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 relative z-50 min-w-[8rem] origin-(--radix-select-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-2xl border border-stroke p-1.5 shadow-lg data-[side=bottom]:translate-y-1 data-[side=top]:-translate-y-1" style="--radix-select-trigger-width:${r.width}px;--radix-select-trigger-height:${r.height}px;--radix-select-content-transform-origin:50% 0px;min-width:${r.width}px"><div data-radix-select-viewport class="p-0 w-full min-w-[var(--radix-select-trigger-width)] scroll-my-1" style="overflow:hidden auto">${opts.map((o) => `<div data-slot="select-item" data-opt="${o}" class="relative flex w-full cursor-default items-center gap-2 rounded-lg py-1.5 pr-8 pl-2 text-sm outline-hidden select-none hover:bg-accent/50">${o}${o === cur ? `<span class="absolute right-2 flex size-3.5 items-center justify-center">${svg(LUCIDE.check, 'size-4')}</span>` : ''}</div>`).join('')}</div></div>`;
    portal.appendChild(menuEl);
    const mw = menuEl.offsetWidth;
    menuEl.style.left = Math.max(8, Math.min(innerWidth - mw - 8, r.left + r.width / 2 - mw / 2)) + 'px';
    menuEl.style.top = r.bottom + 'px';
    menuEl.onclick = (e) => {
      const o = e.target.closest('[data-opt]');
      if (!o) return;
      trigger.querySelector('[data-slot=select-value]').textContent = o.dataset.opt;
      closePortals();
    };
  }
  document.addEventListener('click', (e) => {
    const m = e.target.closest('[data-menu]');
    if (m) {
      e.stopPropagation();
      openMenu(m, [
        // Как в клиенте: значки lucide со своими классами (по ним тема скрывает пункты «Редактировать...»)
        { id: 'edit', label: 'Настройки профиля', icon: 'pencil', lucide: true, run: () => dialog('edit') },
        { id: 'edit-file', label: 'Редактировать файл', icon: 'file-text', lucide: true },
        { id: 'edit-rules', label: 'Редактировать правила', icon: 'list-tree', lucide: true, run: () => { rulesEditing = true; rulesPanel = null; renderRules(); go('rules'); } },
        { id: 'file', label: 'Открыть файл', icon: 'folder-open', lucide: true },
        '-',
        { id: 'del', label: 'Удалить', icon: 'trash', danger: true, run: () => dialog('delete') }
      ]);
      return;
    }
    if (menuEl && !e.target.closest('.kt-pop') && !e.target.closest('[data-select]')) closePortals();
  }, true);

  /* Обновление клиента (components/updater/update-banner.tsx, с 1.7.5): плашка поверх окна, под ней по кнопке
     «Что нового» - список изменений. Скругление плашки - в style, класса rounded-2xl у неё нет */
  let bannerEl = null, notesEl = null, bannerTimer = 0;
  const closeNotes = () => {
    if (!notesEl) return;
    const el = notesEl, box = el.firstElementChild;
    notesEl = null;
    box.dataset.state = 'closed';
    const name = getComputedStyle(box).animationName;
    if (!name || name === 'none') el.remove();
    else { box.addEventListener('animationend', (e) => { if (e.target === box) el.remove(); }); setTimeout(() => el.remove(), 600); }
  };
  function closeBanner() { clearInterval(bannerTimer); closeNotes(); bannerEl?.remove(); bannerEl = null; }
  function openNotes() {
    const r = bannerEl.firstElementChild.getBoundingClientRect(), w = 384;
    notesEl = document.createElement('div');
    notesEl.setAttribute('data-radix-popper-content-wrapper', '');
    notesEl.className = 'kt-pop';
    notesEl.style.cssText = `left:${Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2))}px;top:${r.bottom + 8}px`;
    notesEl.innerHTML = `<div role="dialog" data-slot="popover-content" data-state="open" data-side="bottom" data-align="center" class="text-foreground backdrop-blur-xl data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 z-50 origin-(--radix-popover-content-transform-origin) rounded-2xl border border-stroke p-4 shadow-lg outline-hidden flex w-96 flex-col gap-3 bg-card/90 dark:bg-card/50" style="--radix-popover-content-transform-origin:50% 0px">
      <div class="-mx-4 max-h-56 overflow-y-auto px-4 text-sm leading-6 text-foreground select-text custom-scrollbar"><ul class="flex list-disc flex-col gap-1.5 pl-5 marker:text-muted-foreground"><li>Обновление ставится прямо из окна программы</li><li>Плавное закрытие списков</li><li>Исправлены отступы у переключателей</li></ul></div>
      <p class="text-[13px] text-muted-foreground">Koala Clash перезапустится, подключение ненадолго прервётся</p>
      <div class="flex items-center gap-2">${button('ghost', `${svg(EXTERNAL)}Открыть на GitHub`, 'github', 'sm', '-ml-2')}${button('default', 'Обновить', 'banner-start', 'sm', 'ml-auto')}</div></div>`;
    portal.appendChild(notesEl);
  }
  const bannerText = (t, cls = 'whitespace-nowrap text-foreground tabular-nums') => `<span class="text-sm font-medium ${cls}">${t}</span>`;
  function bannerPhase(phase, progress = 0) {
    const box = bannerEl.querySelector('[data-kt-line]');
    if (phase === 'ready') box.innerHTML = bannerText('Версия 1.7.6 доступна') + button('default', '<span>Что нового</span>', 'banner-notes', 'sm', 'h-7 overflow-hidden rounded-full px-4 text-xs font-semibold');
    else if (phase === 'downloading') box.innerHTML = bannerText(`Загрузка ${progress} %`)
      + `<div class="relative w-28 overflow-hidden rounded-full"><div role="progressbar" data-slot="progress" class="bg-primary/20 relative h-2 w-full overflow-hidden rounded-full"><div data-slot="progress-indicator" class="bg-primary h-full w-full flex-1 transition-all" style="transform:translateX(-${100 - progress}%)"></div></div><span aria-hidden="true" class="absolute inset-y-0 left-0 w-1/2 animate-[update-sheen_1.6s_ease-in-out_infinite] bg-linear-to-r from-transparent via-primary-foreground/45 to-transparent motion-reduce:hidden"></span></div>`
      + button('ghost', svg('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'), 'banner-cancel', 'icon-sm', 'size-7 rounded-full');
    else box.innerHTML = `<span class="flex h-7 items-center gap-2 pr-3 text-sm font-medium whitespace-nowrap text-foreground">${svg('<path d="M21 12a9 9 0 1 1-6.219-8.56"/>', 'size-4 animate-spin').replace('<svg', '<svg role="status"')}Проверка файла…</span>`;
  }
  function banner() {
    closeBanner();
    bannerEl = document.createElement('div');
    bannerEl.className = 'pointer-events-none fixed top-2.5 right-0 left-12 z-50 flex justify-center';
    bannerEl.innerHTML = '<div data-slot="popover-anchor" class="kt-banner-enter pointer-events-auto relative flex min-h-10 items-center overflow-hidden border border-stroke bg-card/50 py-1.5 pr-2 pl-5 shadow-lg backdrop-blur-xl" style="border-radius:16px"><div data-kt-line class="flex items-center gap-3"></div></div>';
    portal.appendChild(bannerEl);
    bannerPhase('ready');
  }
  function bannerDownload() {
    closeNotes();
    let p = 0;
    bannerPhase('downloading', p);
    bannerTimer = setInterval(() => {
      p += 4;
      if (p < 100) {
        bannerEl.querySelector('span').textContent = `Загрузка ${p} %`;
        bannerEl.querySelector('[data-slot=progress-indicator]').style.transform = `translateX(-${100 - p}%)`;
        return;
      }
      clearInterval(bannerTimer);
      bannerPhase('checking');
      setTimeout(closeBanner, 1800);
    }, 140);
  }

  let toaster = null;
  function toast(text, type = 'info') {
    if (!toaster) {
      const sec = document.createElement('section');
      sec.setAttribute('aria-label', 'Notifications');
      sec.innerHTML = `<ol data-sonner-toaster data-theme="${state.dark ? 'dark' : 'light'}" data-rich-colors="true" data-y-position="bottom" data-x-position="right" class="toaster group kt-toaster" style="--normal-bg:var(--popover);--normal-text:var(--popover-foreground);--normal-border:var(--border);--border-radius:var(--radius)"></ol>`;
      portal.appendChild(sec);
      toaster = sec.firstElementChild;
    }
    const li = document.createElement('li');
    li.setAttribute('data-sonner-toast', '');
    li.dataset.type = type;
    li.dataset.styled = 'true'; li.dataset.mounted = 'true'; li.dataset.visible = 'true';
    li.className = 'kt-toast-enter';
    li.style.cssText = 'width:320px;padding:14px 16px;display:flex;gap:8px;align-items:center;background:var(--normal-bg);color:var(--normal-text);border:1px solid var(--normal-border);border-radius:var(--border-radius);font-size:13px;box-shadow:0 4px 12px rgb(0 0 0 / 10%)';
    li.innerHTML = `<div data-icon>${svg(type === 'success' ? '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>' : '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>')}</div><div data-content><div data-title>${esc(text)}</div></div>`;
    toaster.appendChild(li);
    setTimeout(() => { li.className = 'kt-toast-leave'; setTimeout(() => li.remove(), 220); }, 3200);
  }

  let dlgEl = null;
  /* Окна (components/ui/dialog.tsx, с 1.7): «Новый профиль» (profiles/import-profile-modal.tsx), «Настройки
     профиля» (profile-settings-modal.tsx), подтверждения (base/base-confirm.tsx) */
  const fieldLabel = (text, id = '') => `<label${id ? ` for="${id}"` : ''} class="px-1 text-[13px] font-medium text-muted-foreground">${text}</label>`;
  const PASTE = '<path d="M11 14h10"/><path d="M16 4h2a2 2 0 0 1 2 2v1.344"/><path d="m17 18 4-4-4-4"/><path d="M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 1.793-1.113"/><rect x="8" y="2" width="8" height="4" rx="1"/>';
  const urlField = (id, value) => `<div data-slot="input-group" role="group" class="group/input-group border-stroke relative flex w-full rounded-xl border bg-card/50 backdrop-blur-xl transition-[color,box-shadow] outline-none min-w-0 has-[>textarea]:h-auto min-h-9 items-start"><textarea id="${id}" data-slot="input-group-control" rows="1" spellcheck="false" placeholder="https://…" class="placeholder:text-muted-foreground flex field-sizing-content w-full px-3 outline-none flex-1 resize-none rounded-none border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent max-h-24 min-h-0 py-2 font-mono text-[12.5px] leading-5 break-all md:text-[12.5px]">${esc(value)}</textarea><div role="group" data-slot="input-group-addon" data-align="inline-end" class="text-muted-foreground flex h-auto cursor-text items-center justify-center gap-2 text-sm font-medium select-none order-last pr-3 has-[>button]:mr-[-0.45rem] self-start py-1.5"><button type="button" data-slot="button" data-variant="ghost" data-size="icon-xs" aria-label="Вставить из буфера обмена" data-tip="Вставить из буфера обмена" class="inline-flex items-center justify-center whitespace-nowrap text-sm font-medium transition-all outline-none hover:bg-accent/50 text-foreground shadow-none size-6 rounded-[calc(var(--radius)-5px)] p-0 cursor-pointer">${svg(PASTE, 'size-3.5')}</button></div></div>`;
  const textInput = (id, value, placeholder, extra = '') => `<input id="${id}" data-slot="input" value="${esc(value)}" placeholder="${placeholder}" class="file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground border-stroke h-9 w-full min-w-0 rounded-xl border bg-card/50 backdrop-blur-xl px-3 py-1 text-base transition-[color,box-shadow] outline-none md:text-sm ${extra}">`;
  const disclosure = (label, body) => `<div class="flex flex-col" data-disclosure><button type="button" aria-expanded="false" data-disclosure-toggle class="flex cursor-pointer items-center gap-1 self-start rounded-md px-1 py-1 text-[13px] font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60">${svg('<path d="m9 18 6-6-6-6"/>', 'size-4 transition-transform duration-200')}${label}</button><div class="overflow-hidden" hidden><div class="pt-2">${body}</div></div></div>`;
  const downloadOptions = () => group(swRow('Обновлять через прокси', false, 'profile-use-proxy', { desc: 'Если сервер подписки недоступен без VPN' }))
    + `<div class="flex flex-col gap-1.5">${fieldLabel('Свой User-Agent', 'profile-ua')}${textInput('profile-ua', '', 'koala-clash/1.7.5', 'font-mono text-[12.5px] md:text-[12.5px]')}</div>`;
  const intervalSlider = () => {
    const stops = ['Вручную', '1 ч', '6 ч', '12 ч', '1 д'], idx = 2, last = stops.length - 1, left = (i) => `calc(${(i / last) * 100}% + ${8 - (i / last) * 16}px)`;
    return `<div class="flex flex-col gap-1.5"><div class="flex items-baseline justify-between gap-3 px-1"><span class="text-[13px] font-medium text-muted-foreground">Обновлять</span><span class="text-sm font-medium">Каждые 6 часов</span></div><div class="flex flex-col gap-2.5 px-1 pt-1"><span dir="ltr" data-orientation="horizontal" class="relative flex h-5 w-full touch-none items-center select-none data-disabled:opacity-50"><span data-orientation="horizontal" class="relative h-1.5 grow overflow-hidden rounded-full bg-foreground/10"><span data-orientation="horizontal" class="absolute h-full bg-gradient-to-r from-gradient-start-power-on to-gradient-end-power-on" style="left:0%;right:${100 - (idx / last) * 100}%"></span></span>${stops.map((s, i) => i > idx ? `<span aria-hidden="true" class="pointer-events-none absolute top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground/30" style="left:${left(i)}"></span>` : '').join('')}<span style="position:absolute;left:${left(idx)};transform:translateX(-50%)"><span role="slider" aria-valuenow="${idx}" class="z-10 block size-4 cursor-grab rounded-full border border-stroke-power-on bg-white shadow-md outline-none transition-transform focus-visible:ring-4 focus-visible:ring-ring/40 active:cursor-grabbing active:scale-110"></span></span></span><div aria-hidden="true" class="relative h-4 text-[11px] text-muted-foreground">${stops.map((s, i) => `<span class="absolute top-0 whitespace-nowrap ${i === 0 ? 'left-0' : i === last ? 'right-0' : '-translate-x-1/2'}${i === idx ? ' text-foreground' : ''}"${i > 0 && i < last ? ` style="left:${left(i)}"` : ''}>${s}</span>`).join('')}</div></div><p class="px-1 pt-0.5 text-[13px] text-muted-foreground">Провайдер советует обновлять каждые 6 часов</p></div>`;
  };
  function dialog(kind) {
    closeDialog();
    // В клиенте классы окна сливает tailwind-merge: своя ширина и раскладка вытесняют w-full, sm:max-w-lg и grid
    const merge = (base, cls) => base.split(' ').filter((c) => !(c === 'w-full' && /(^| )w-/.test(cls)) && !(c === 'sm:max-w-lg' && cls.includes('sm:max-w-')) && !(c === 'grid' && /(^| )flex( |$)/.test(cls))).join(' ') + ' ' + cls;
    const shell = (body, cls = 'w-[min(500px,calc(100%-2rem))]') => `<div data-slot="dialog-overlay" data-state="open" class="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"></div>
      <div role="dialog" data-slot="dialog-content" data-state="open" class="${merge('bg-card/90 dark:bg-card/50 backdrop-blur-xl data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 fixed top-[50%] left-[50%] z-50 grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-2xl border border-stroke p-6 shadow-lg duration-200 outline-none sm:max-w-lg', cls)}">${body}</div>`;
    const header = (title, desc = '') => `<div data-slot="dialog-header" class="flex flex-col gap-2 text-center sm:text-left"><h2 data-slot="dialog-title" class="text-lg leading-none font-semibold text-foreground">${title}</h2>${desc ? `<p data-slot="dialog-description" class="text-muted-foreground text-sm">${desc}</p>` : ''}</div>`;
    const footer = (...btns) => `<div data-slot="dialog-footer" class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">${btns.join('')}</div>`;
    const body = (inner, gap = 'gap-4') => `<div class="-mx-6 flex min-h-0 flex-col ${gap} overflow-y-auto px-6 pb-1 custom-scrollbar">${inner}</div>`;
    let html = '';
    if (kind === 'import') {
      html = shell(header('Новый профиль').replace('class="flex flex-col', 'class="app-drag flex flex-col') + body(
        `<div class="flex flex-col gap-1.5">${fieldLabel('Адрес подписки', 'import-url')}${urlField('import-url', '')}<button type="button" class="mt-0.5 flex max-w-full cursor-pointer items-center gap-1.5 rounded-lg border border-stroke-power-on/40 bg-gradient-to-br from-gradient-start-power-on/10 to-gradient-end-power-on/10 px-2.5 py-1 text-xs transition-colors hover:from-gradient-start-power-on/20 hover:to-gradient-end-power-on/20 self-start">${svg(PASTE, 'size-3.5 shrink-0')}<span class="truncate">Вставить <span class="font-mono">sub.koala-vpn.net</span></span></button></div>`
        + `<div aria-hidden="true" class="flex items-center gap-3 px-1 text-xs text-muted-foreground"><span class="h-px flex-1 bg-border"></span>или<span class="h-px flex-1 bg-border"></span></div>`
        + `<div class="flex gap-2">${button('outline', `${svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M12 12v6"/><path d="m15 15-3-3-3 3"/>')}Выбрать файл`, 'file', 'sm', 'flex-1')}${button('outline', `${svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M9 15h6"/><path d="M12 18v-6"/>')}Пустой профиль`, 'blank', 'sm', 'flex-1')}</div>`
        + disclosure('Дополнительные настройки', `<div class="flex flex-col gap-4"><div class="flex flex-col gap-1.5">${fieldLabel('Имя', 'import-name')}${textInput('import-name', '', 'Как назовёт провайдер', 'h-9')}</div>${downloadOptions()}</div>`))
        + footer(button('ghost', 'Отмена', 'close'), button('default', 'Импортировать', 'ok-import')), 'flex max-h-[calc(100%-4rem)] w-120 flex-col sm:max-w-none');
    } else if (kind === 'edit') {
      const p = PROFILES[state.profile] || PROFILES[0];
      html = shell(`<h2 data-slot="dialog-title" class="sr-only">Настройки профиля</h2>` + body(
        `<div class="flex items-center gap-3"><div aria-hidden="true" class="flex size-11 shrink-0 items-center justify-center rounded-full border border-stroke-power-on/50 bg-gradient-to-br from-gradient-start-power-on/40 to-gradient-end-power-on/40 text-lg font-semibold">${esc(p.name.trim()[0] || '?').toUpperCase()}</div><div class="min-w-0 flex-1"><div class="group/name relative -ml-2.5 inline-grid max-w-full"><span aria-hidden="true" class="invisible col-start-1 row-start-1 h-9 min-w-24 overflow-hidden border border-transparent pr-8 pl-2.5 text-lg font-semibold whitespace-pre">${esc(p.name)}</span>${textInput('profile-name', p.name, '', 'col-start-1 row-start-1 h-9 border-transparent bg-transparent pr-8 pl-2.5 text-lg font-semibold shadow-none backdrop-blur-none md:text-lg hover:border-stroke hover:bg-card/50 focus-visible:border-stroke focus-visible:bg-card/50').replace(' border-stroke h-9 w-full', ' w-full').replace(' bg-card/50 backdrop-blur-xl px-3', ' px-3')}${svg(LUCIDE.pencil, 'pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-muted-foreground group-focus-within/name:opacity-0')}</div><p class="text-[13px] text-muted-foreground">Обновлено 2 часа назад</p></div></div>`
        + `<div class="flex flex-col gap-1.5">${fieldLabel('Адрес подписки', 'profile-url')}${urlField('profile-url', 'https://sub.koala-vpn.net/api/v1/client/subscribe?token=3f9c2a7e')}</div>`
        + intervalSlider()
        + disclosure('Дополнительные настройки', `<div class="flex flex-col gap-4">${downloadOptions()}</div>`), 'gap-5')
        + footer(button('ghost', 'Отмена', 'close'), button('default', 'Сохранить', 'ok-save')), 'flex max-h-[calc(100%-4rem)] w-120 flex-col sm:max-w-none');
    } else {
      const D = {
        delete: ['Удалить профиль?', 'Профиль и его настройки будут удалены без возможности восстановления.', ['destructive', 'Удалить', 'ok-delete']],
        quit: ['Выйти из Koala Clash?', 'Подключение будет разорвано, системный прокси - отключён.', ['destructive', 'Выйти', 'close']]
      }[kind];
      if (!D) return;
      html = shell(header(D[0], D[1]) + footer(button('ghost', 'Отмена', 'close'), button(...D[2])).replace('sm:justify-end"', 'sm:justify-end sm:flex-wrap"'));
    }
    dlgEl = document.createElement('div');
    dlgEl.innerHTML = html;
    portal.appendChild(dlgEl);
    dlgEl.querySelector('[data-slot=dialog-overlay]').onclick = closeDialog;
    dlgEl.addEventListener('click', (e) => {
      const d = e.target.closest('[data-disclosure-toggle]');
      if (d) {
        const open = d.getAttribute('aria-expanded') !== 'true';
        d.setAttribute('aria-expanded', String(open));
        d.querySelector('svg').classList.toggle('rotate-90', open);
        d.nextElementSibling.hidden = !open;
        return;
      }
      const s = e.target.closest('[data-switch]');
      if (s) { const on = s.dataset.state !== 'checked'; s.dataset.state = on ? 'checked' : 'unchecked'; s.firstElementChild.dataset.state = s.dataset.state; }
    });
  }
  function closeDialog() { dlgEl?.remove(); dlgEl = null; }

  /* Общие действия по data-act */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-act]');
    if (!a) return;
    const act = a.dataset.act;
    if (act === 'close') closeDialog();
    else if (act === 'ok-import') { closeDialog(); toast('Профиль импортирован', 'success'); }
    else if (act === 'ok-save') { closeDialog(); toast('Изменения сохранены', 'success'); }
    else if (act === 'ok-delete') { closeDialog(); toast('Профиль удалён', 'info'); }
    else if (act === 'import') dialog('import');
    else if (act === 'save') toast('Настройки сохранены', 'success');
    else if (act === 'reset') toast('Настройки сброшены', 'info');
    else if (act === 'delete') dialog('delete');
    else if (act === 'more') openMenu(a, [{ id: 'a', label: 'Экспорт настроек', icon: 'file' }, { id: 'b', label: 'Открыть папку', icon: 'file' }]);
    else if (act === 'refresh-profile') { a.classList.add('kt-spin'); setTimeout(() => { a.classList.remove('kt-spin'); toast('Подписка обновлена', 'success'); }, 900); }
    else if (act === 'update') banner();
    else if (act === 'banner-notes') {
      const open = !notesEl;
      if (open) openNotes(); else closeNotes();
      a.firstElementChild.textContent = open ? 'Скрыть' : 'Что нового';
    } else if (act === 'banner-start') bannerDownload();
    else if (act === 'banner-cancel') { clearInterval(bannerTimer); bannerPhase('ready'); }
    else if (act === 'support') toast('Откроется чат поддержки', 'info');
    else if (act === 'close-all') toast('Все подключения закрыты', 'info');
    else if (act === 'rules-edit') { rulesEditing = true; renderRules(); rulesHeader(); }
    else if (act === 'rules-close') { rulesEditing = false; rulesPanel = null; renderRules(); rulesHeader(); }
    else if (act === 'rules-yaml') toast('YAML-редактор в макете не показан', 'info');
    else if (act === 'resources') toast('Ресурсы: наборы правил и базы GeoIP', 'info');
  });
  $('hdrAction').onclick = () => toast(state.page === 'proxies' ? 'Задержки обновлены' : 'Данные обновлены', 'info');
  document.querySelectorAll('[data-wc]').forEach((b) => b.onclick = () => {
    if (b.dataset.wc === 'close') { dialog('quit'); return; }
    const w = $('wrapper');
    w.classList.remove('kt-bump'); void w.offsetWidth; w.classList.add('kt-bump');
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closePortals(); closeDialog(); closeBanner(); } });

  /* ---------- Начальная отрисовка ---------- */
  renderProfiles();
  renderProxies();
  renderConns();
  setSidebar(false);

  /* ---------- API для конструктора ---------- */
  const themeEl = $('kt-theme');
  window.KT = {
    setCSS(css) { if (themeEl.textContent !== css) themeEl.textContent = css; },
    setDark,
    go,
    setPower,
    setSidebar,
    replay,
    toast,
    dialog: (kind = 'import') => dialog(kind),
    closeDialog,
    banner() { if (bannerEl) closeBanner(); else banner(); },
    menu() {
      go('profiles');
      setTimeout(() => { const b = document.querySelector('[data-menu]'); if (b) b.click(); }, 30);
    },
    tooltip() {
      const b = document.querySelector('[data-page-link="proxies"]');
      if (b) showTip(b);
    },
    highlight(selector) {
      document.querySelectorAll('.kt-highlight').forEach((x) => x.classList.remove('kt-highlight'));
      if (!selector) return;
      document.querySelectorAll(selector).forEach((x) => x.classList.add('kt-highlight'));
    },
    getState: () => ({ page: state.page, dark: state.dark, power: state.power, sidebar: state.sidebar }),
    listen(fn) { listeners.add(fn); return () => listeners.delete(fn); }
  };
  window.dispatchEvent(new Event('kt-ready'));
  try { window.parent?.postMessage({ type: 'kt-ready' }, '*'); } catch (e) { /* без родителя */ }
})();
