import { AppLanguage } from '../types/game';

interface TranslationDict {
  tagline: string;
  searchPlaceholder: string;
  discover: string;
  categories: string;
  library: string;
  favorites: string;
  myHub: string;
  admin: string;
  playNow: string;
  continuePlaying: string;
  trendingGames: string;
  popularGames: string;
  newGames: string;
  recommendedGames: string;
  allGames: string;
  featuredPick: string;
  highScore: string;
  noGamesFound: string;
  settings: string;
  darkMode: string;
  soundEffects: string;
  language: string;
  gameHistory: string;
  myHighScores: string;
  installApp: string;
}

const DICTIONARY: Record<AppLanguage, TranslationDict> = {
  en: {
    tagline: 'Play More, Enjoy More!',
    searchPlaceholder: 'Search 15+ games or 25 categories...',
    discover: 'Discover',
    categories: 'Categories',
    library: 'All Games',
    favorites: 'Favorites',
    myHub: 'My Hub',
    admin: 'Admin',
    playNow: 'Play Now',
    continuePlaying: 'Continue Playing',
    trendingGames: 'Trending Games',
    popularGames: 'Popular Games',
    newGames: 'New Games',
    recommendedGames: 'Recommended Games',
    allGames: 'All Games',
    featuredPick: 'Featured Game',
    highScore: 'Best',
    noGamesFound: 'No games match your search or filter yet.',
    settings: 'Settings',
    darkMode: 'Dark Mode',
    soundEffects: 'Sound Effects',
    language: 'Language',
    gameHistory: 'Game History',
    myHighScores: 'My High Scores',
    installApp: 'Install App',
  },
  es: {
    tagline: '¡Juega Más, Disfruta Más!',
    searchPlaceholder: 'Buscar juegos o categorías...',
    discover: 'Descubrir',
    categories: 'Categorías',
    library: 'Juegos',
    favorites: 'Favoritos',
    myHub: 'Mi Perfil',
    admin: 'Admin',
    playNow: 'Jugar',
    continuePlaying: 'Seguir Jugando',
    trendingGames: 'Tendencias',
    popularGames: 'Juegos Populares',
    newGames: 'Juegos Nuevos',
    recommendedGames: 'Recomendados',
    allGames: 'Todos los Juegos',
    featuredPick: 'Juego Destacado',
    highScore: 'Récord',
    noGamesFound: 'No se encontraron juegos.',
    settings: 'Ajustes',
    darkMode: 'Modo Oscuro',
    soundEffects: 'Efectos de Sonido',
    language: 'Idioma',
    gameHistory: 'Historial',
    myHighScores: 'Mis Récords',
    installApp: 'Instalar App',
  },
  fr: {
    tagline: 'Jouez Plus, Profitez Plus !',
    searchPlaceholder: 'Rechercher des jeux ou catégories...',
    discover: 'Découvrir',
    categories: 'Catégories',
    library: 'Tous les Jeux',
    favorites: 'Favoris',
    myHub: 'Mon Espace',
    admin: 'Admin',
    playNow: 'Jouer',
    continuePlaying: 'Continuer',
    trendingGames: 'Tendances',
    popularGames: 'Jeux Populaires',
    newGames: 'Nouveautés',
    recommendedGames: 'Recommandés',
    allGames: 'Tous les Jeux',
    featuredPick: 'Jeu Vedette',
    highScore: 'Record',
    noGamesFound: 'Aucun jeu trouvé.',
    settings: 'Paramètres',
    darkMode: 'Mode Sombre',
    soundEffects: 'Effets Sonores',
    language: 'Langue',
    gameHistory: 'Historique',
    myHighScores: 'Meilleurs Scores',
    installApp: 'Installer',
  },
  hi: {
    tagline: 'ज़्यादा खेलें, ज़्यादा मज़ा लें!',
    searchPlaceholder: 'गेम या श्रेणी खोजें...',
    discover: 'खोजें',
    categories: 'श्रेणियाँ',
    library: 'सभी गेम',
    favorites: 'पसंदीदा',
    myHub: 'मेरा हब',
    admin: 'एडमिन',
    playNow: 'अभी खेलें',
    continuePlaying: 'खेलना जारी रखें',
    trendingGames: 'ट्रेंडिंग गेम',
    popularGames: 'लोकप्रिय गेम',
    newGames: 'नए गेम',
    recommendedGames: 'सुझाए गए गेम',
    allGames: 'सभी गेम',
    featuredPick: 'फीचर्ड गेम',
    highScore: 'सर्वश्रेष्ठ',
    noGamesFound: 'कोई गेम नहीं मिला।',
    settings: 'सेटिंग्स',
    darkMode: 'डार्क मोड',
    soundEffects: 'ध्वनि प्रभाव',
    language: 'भाषा',
    gameHistory: 'गेम इतिहास',
    myHighScores: 'मेरे उच्च स्कोर',
    installApp: 'ऐप इंस्टॉल करें',
  },
  ar: {
    tagline: 'العب أكثر، استمتع أكثر!',
    searchPlaceholder: 'ابحث عن الألعاب أو الفئات...',
    discover: 'اكتشف',
    categories: 'الفئات',
    library: 'كل الألعاب',
    favorites: 'المفضلة',
    myHub: 'ملفي',
    admin: 'الإدارة',
    playNow: 'العب الآن',
    continuePlaying: 'متابعة اللعب',
    trendingGames: 'الألعاب الرائجة',
    popularGames: 'الألعاب الشائعة',
    newGames: 'ألعاب جديدة',
    recommendedGames: 'موصى بها',
    allGames: 'كل الألعاب',
    featuredPick: 'اللعبة المميزة',
    highScore: 'الأفضل',
    noGamesFound: 'لم يتم العثور على ألعاب.',
    settings: 'الإعدادات',
    darkMode: 'الوضع الداكن',
    soundEffects: 'المؤثرات الصوتية',
    language: 'اللغة',
    gameHistory: 'سجل اللعب',
    myHighScores: 'أعلى نتائجي',
    installApp: 'تثبيت التطبيق',
  },
};

export function t(lang: AppLanguage): TranslationDict {
  return DICTIONARY[lang] || DICTIONARY.en;
}
