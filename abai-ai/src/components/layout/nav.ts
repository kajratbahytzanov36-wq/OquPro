import {
  MessageCircle, ScrollText, Feather, User, Library, Languages, BookMarked, ClipboardCheck, Trophy, PenTool,
  FileText, Microscope, BookOpenText, Landmark, GraduationCap, Presentation, Award, LayoutGrid, type LucideIcon,
} from 'lucide-react';

export interface NavItem { to: string; label: string; icon: LucideIcon; desc: string }
export interface NavGroup { label: string; items: NavItem[] }

export const NAV: NavGroup[] = [
  {
    label: 'Абай',
    items: [
      { to: '/suhbat', label: 'Абаймен сұхбат', icon: MessageCircle, desc: 'Сөйлейтін 3D Абайға сұрақ қой' },
      { to: '/qara-sozder', label: '45 қара сөз', icon: ScrollText, desc: 'Ғақлия сөздер мен түсіндірме' },
      { to: '/olender', label: 'Өлеңдер әлемі', icon: Feather, desc: 'Абай өлеңдері және талдау' },
      { to: '/omirbayan', label: 'Өмірбаяны', icon: User, desc: 'Ақынның өмір жолы' },
      { to: '/muzey', label: 'Әдеби мұражай', icon: Landmark, desc: 'Виртуалды экспозиция' },
    ],
  },
  {
    label: 'Оқу',
    items: [
      { to: '/synyp', label: '5–11 сынып бағдарламасы', icon: GraduationCap, desc: 'Сабақтар, тапсырмалар, тесттер' },
      { to: '/til', label: 'Қазақ тілі', icon: Languages, desc: 'Фонетикадан синтаксиске дейін' },
      { to: '/adebiet', label: 'Қазақ әдебиеті', icon: Library, desc: 'Ақын-жазушылар мен дәуірлер' },
      { to: '/sozdik', label: 'Терминдер сөздігі', icon: BookMarked, desc: 'Әдеби және тілдік ұғымдар' },
      { to: '/matin', label: 'Мәтінмен жұмыс', icon: BookOpenText, desc: 'Оқу сауаттылығы' },
    ],
  },
  {
    label: 'Сынақ',
    items: [
      { to: '/test', label: 'Интерактивті тест', icon: ClipboardCheck, desc: '6 түрлі сұрақ, автоматты бағалау' },
      { to: '/viktorina', label: 'Викторина', icon: Trophy, desc: 'Жылдамдық пен білім жарысы' },
    ],
  },
  {
    label: 'Шеберхана',
    items: [
      { to: '/shygarmashylyq', label: 'Шығармашылық шеберхана', icon: PenTool, desc: 'Өлең, акростих, хат, әңгіме' },
      { to: '/esse', label: 'Эссе жазу', icon: FileText, desc: 'AI бағалауымен' },
      { to: '/olen-taldau', label: 'Өлең талдау', icon: Microscope, desc: 'Буын, ұйқас, көркемдегіш құрал' },
    ],
  },
  {
    label: 'Кабинет',
    items: [
      { to: '/kabinet', label: 'Оқушы кабинеті', icon: LayoutGrid, desc: 'Нәтижелер, тапсырмалар' },
      { to: '/mugalim', label: 'Мұғалім кабинеті', icon: Presentation, desc: 'Сыныптар, тесттер, статистика' },
      { to: '/jetistikter', label: 'Жетістіктер', icon: Award, desc: 'Ұпайлар мен марапаттар' },
    ],
  },
];
