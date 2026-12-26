/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
/* LEGACY UI enhancements: navigation, localization, theme and subtle motion. */
/* این فایل بخش‌های مختلف رابط کاربری را مدیریت می‌کند؛ برای تغییرش، اول واژه‌نامه ترجمه‌ها و بعد زبان، پوسته و انیمیشن‌ها را بررسی کنید. */
// Shared browser script loaded on every page. It has two big parts: translation dictionaries (English text -> 8 languages) and functions that add the shared navigation, switch language, switch theme and add small animations.\nIt is wrapped in an IIFE (a function that runs at once) with "use strict", so helper names stay private to this file.
(() => {
  "use strict";

  // Language code -> name shown in the language menu.
  const languageNames = {
    en: "English",
    fa: "فارسی",
    ar: "العربية",
    es: "Español",
    de: "Deutsch",
    nl: "Nederlands",
    fr: "Français",
    pl: "Polski",
    it: "Italiano",
  };
  // First dictionary: English text -> [Persian, Arabic, Spanish].
  const translations = {
    "About Us": ["درباره ما", "من نحن", "Acerca de"],
    Features: ["امکانات", "المميزات", "Funciones"],
    Login: ["ورود", "تسجيل الدخول", "Iniciar sesión"],
    "Activate Invitation": [
      "فعال‌سازی دعوت‌نامه",
      "تفعيل الدعوة",
      "Activar invitación",
    ],
    Home: ["خانه", "الرئيسية", "Inicio"],
    "Activate Account": ["فعال‌سازی حساب", "تفعيل الحساب", "Activar cuenta"],
    Dashboard: ["داشبورد", "لوحة التحكم", "Panel"],
    "My Assets": ["دارایی‌های من", "أصولي", "Mis activos"],
    "Assigned Assets": [
      "دارایی‌های تخصیص‌یافته",
      "الأصول المخصصة",
      "Activos asignados",
    ],
    "My Assets": ["دارایی‌های من", "أصولي", "Mis activos"],
    Beneficiaries: ["وارثان", "المستفيدون", "Beneficiarios"],
    "Other Beneficiaries": [
      "سایر وارثان",
      "مستفيدون آخرون",
      "Otros beneficiarios",
    ],
    "Transfer Rules": [
      "قوانین انتقال",
      "قواعد النقل",
      "Reglas de transferencia",
    ],
    Requests: ["درخواست‌ها", "الطلبات", "Solicitudes"],
    Documents: ["اسناد", "المستندات", "Documentos"],
    "Audit Log": ["گزارش رویدادها", "سجل التدقيق", "Registro de auditoría"],
    "My Profile": ["پروفایل من", "ملفي الشخصي", "Mi perfil"],
    "System Overview": [
      "نمای کلی سامانه",
      "نظرة عامة على النظام",
      "Resumen del sistema",
    ],
    Accounts: ["حساب‌ها", "الحسابات", "Cuentas"],
    "System Audit Log": [
      "گزارش رویدادهای سیستم",
      "سجل تدقيق النظام",
      "Auditoría del sistema",
    ],
    "Protecting what matters.": [
      "محافظت از آنچه ارزشمند است.",
      "نحمي ما يهمك.",
      "Protegemos lo que importa.",
    ],
    "PRIVATE DIGITAL INHERITANCE": [
      "مدیریت خصوصی میراث دیجیتال",
      "إدارة الميراث الرقمي الخاص",
      "HERENCIA DIGITAL PRIVADA",
    ],
    "Protect your legacy.": [
      "از میراث خود محافظت کنید.",
      "احمِ إرثك.",
      "Protege tu legado.",
    ],
    "Give tomorrow clarity.": [
      "برای آینده شفافیت بسازید.",
      "امنح الغد وضوحًا.",
      "Da claridad al mañana.",
    ],
    "A private space to organize what matters, define who it is meant for, and make your wishes easier to understand and follow.":
      [
        "فضایی خصوصی برای سامان‌دهی دارایی‌های مهم، تعیین افراد موردنظر و ثبت خواسته‌هایی روشن و قابل پیگیری.",
        "مساحة خاصة لتنظيم ما يهمك وتحديد المستفيدين وجعل رغباتك واضحة وسهلة المتابعة.",
        "Un espacio privado para organizar lo importante, definir a quién va destinado y dejar instrucciones claras.",
      ],
    "Controlled access": [
      "دسترسی کنترل‌شده",
      "وصول مضبوط",
      "Acceso controlado",
    ],
    "Permissions by role": [
      "دسترسی بر اساس نقش",
      "صلاحيات حسب الدور",
      "Permisos por función",
    ],
    "Clear instructions": [
      "دستورالعمل‌های روشن",
      "تعليمات واضحة",
      "Instrucciones claras",
    ],
    "Structured transfer rules": [
      "قوانین ساختاریافته انتقال",
      "قواعد نقل منظمة",
      "Reglas de transferencia estructuradas",
    ],
    Accountability: ["پاسخ‌گویی", "المساءلة", "Trazabilidad"],
    "Traceable activity history": [
      "تاریخچه فعالیت قابل پیگیری",
      "سجل نشاط قابل للتتبع",
      "Historial de actividad rastreable",
    ],
    "Private workspace": [
      "فضای کاری خصوصی",
      "مساحة عمل خاصة",
      "Espacio de trabajo privado",
    ],
    "Your records in one place": [
      "همه سوابق در یک مکان",
      "سجلاتك في مكان واحد",
      "Tus registros en un solo lugar",
    ],
    "Plan with care. Preserve with clarity.": [
      "با دقت برنامه‌ریزی کنید؛ با شفافیت حفظ کنید.",
      "خطط بعناية واحفظ بوضوح.",
      "Planifica con cuidado. Conserva con claridad.",
    ],
    "LEGACY ACCESS": ["ورود به LEGACY", "الدخول إلى LEGACY", "ACCESO A LEGACY"],
    "Secure workspace": ["فضای امن", "مساحة آمنة", "Espacio seguro"],
    WORKSPACE: ["فضای کاری", "مساحة العمل", "ESPACIO DE TRABAJO"],
    "SYSTEM CONTROL": ["کنترل سیستم", "التحكم بالنظام", "CONTROL DEL SISTEMA"],
    "YOUR PRIVATE WORKSPACE": [
      "فضای کاری خصوصی شما",
      "مساحة عملك الخاصة",
      "TU ESPACIO PRIVADO",
    ],
    "YOUR LEGACY STARTS HERE": [
      "میراث شما از اینجا آغاز می‌شود",
      "إرثك يبدأ من هنا",
      "TU LEGADO EMPIEZA AQUÍ",
    ],
    "DIGITAL INHERITANCE MANAGEMENT": [
      "مدیریت میراث دیجیتال",
      "إدارة الميراث الرقمي",
      "GESTIÓN DE HERENCIA DIGITAL",
    ],
    "Your Legacy.": ["میراث شما.", "إرثك.", "Tu legado."],
    "Protected Beyond Life.": [
      "محافظت‌شده، فراتر از زندگی.",
      "محميّ حتى بعد الحياة.",
      "Protegido más allá de la vida.",
    ],
    "A secure digital platform for managing assets, inheritance, and the future of your loved ones.":
      [
        "پلتفرمی امن برای مدیریت دارایی‌ها، میراث و آینده عزیزانتان.",
        "منصة رقمية آمنة لإدارة الأصول والميراث ومستقبل أحبائك.",
        "Una plataforma digital segura para gestionar activos, herencias y el futuro de tus seres queridos.",
      ],
    "Get Started": ["شروع کنید", "ابدأ الآن", "Comenzar"],
    "Already invited?": [
      "از قبل دعوت شده‌اید؟",
      "هل تلقيت دعوة بالفعل؟",
      "¿Ya tienes una invitación?",
    ],
    "Activate your invitation": [
      "دعوت‌نامه خود را فعال کنید",
      "فعّل دعوتك",
      "Activa tu invitación",
    ],
    "More Than Just Assets": [
      "فراتر از دارایی‌ها",
      "أكثر من مجرد أصول",
      "Mucho más que activos",
    ],
    "LEGACY helps individuals organize their digital inheritance, assign beneficiaries, and define exactly how their assets should be transferred.":
      [
        "LEGACY به افراد کمک می‌کند میراث دیجیتال خود را سامان دهند، وارثان را مشخص کنند و شیوه انتقال دارایی‌ها را دقیقاً تعیین کنند.",
        "تساعد LEGACY الأفراد على تنظيم ميراثهم الرقمي وتحديد المستفيدين وآلية نقل الأصول بدقة.",
        "LEGACY ayuda a organizar la herencia digital, asignar beneficiarios y definir cómo deben transferirse los activos.",
      ],
    "What We Offer": ["امکانات ما", "ما نقدمه", "Qué ofrecemos"],
    "Asset Management": ["مدیریت دارایی", "إدارة الأصول", "Gestión de activos"],
    "Register and organize your properties, valuables, and important documents.":
      [
        "املاک، اشیای ارزشمند و اسناد مهم خود را ثبت و سازمان‌دهی کنید.",
        "سجّل ونظّم ممتلكاتك ومقتنياتك الثمينة ومستنداتك المهمة.",
        "Registra y organiza tus propiedades, objetos valiosos y documentos importantes.",
      ],
    "Beneficiary Management": [
      "مدیریت وارثان",
      "إدارة المستفيدين",
      "Gestión de beneficiarios",
    ],
    "Assign beneficiaries and define their respective inheritance shares.": [
      "وارثان را تعیین کنید و سهم هرکدام را مشخص کنید.",
      "حدّد المستفيدين وحصصهم من الميراث.",
      "Asigna beneficiarios y define sus respectivas partes de la herencia.",
    ],
    "Secure Requests": ["درخواست‌های امن", "طلبات آمنة", "Solicitudes seguras"],
    "Submit, review, and manage inheritance requests through a defined workflow.":
      [
        "درخواست‌های مربوط به میراث را در یک فرایند مشخص ثبت، بررسی و مدیریت کنید.",
        "قدّم طلبات الميراث وراجعها وأدرها من خلال سير عمل واضح.",
        "Envía, revisa y gestiona solicitudes de herencia mediante un flujo definido.",
      ],
    "Controlled Access": [
      "دسترسی کنترل‌شده",
      "وصول مضبوط",
      "Acceso controlado",
    ],
    "Define permissions and transfer conditions for every registered asset.": [
      "سطح دسترسی و شرایط انتقال هر دارایی ثبت‌شده را تعیین کنید.",
      "حدّد الأذونات وشروط النقل لكل أصل مسجّل.",
      "Define permisos y condiciones de transferencia para cada activo registrado.",
    ],
    "© 2026 LEGACY. All Rights Reserved.": [
      "© ۲۰۲۶ LEGACY. تمامی حقوق محفوظ است.",
      "© ٢٠٢٦ LEGACY. جميع الحقوق محفوظة.",
      "© 2026 LEGACY. Todos los derechos reservados.",
    ],
    "Welcome to LEGACY": [
      "به LEGACY خوش آمدید",
      "مرحبًا بك في LEGACY",
      "Te damos la bienvenida a LEGACY",
    ],
    "Manage what matters. Protect what comes next.": [
      "آنچه مهم است مدیریت کنید؛ از آنچه در آینده می‌آید محافظت کنید.",
      "أدر ما يهمك واحمِ ما يأتي بعد ذلك.",
      "Gestiona lo que importa. Protege lo que viene.",
    ],
    Register: ["ثبت‌نام", "إنشاء حساب", "Registrarse"],
    "Email Address": ["آدرس ایمیل", "البريد الإلكتروني", "Correo electrónico"],
    Password: ["رمز عبور", "كلمة المرور", "Contraseña"],
    "Full Name": ["نام کامل", "الاسم الكامل", "Nombre completo"],
    "Create Account": ["ایجاد حساب", "إنشاء حساب", "Crear cuenta"],
    "Login to Your Account": [
      "ورود به حساب",
      "الدخول إلى حسابك",
      "Iniciar sesión en tu cuenta",
    ],
    "Enter your email": [
      "ایمیل خود را وارد کنید",
      "أدخل بريدك الإلكتروني",
      "Introduce tu correo electrónico",
    ],
    "Enter your password": [
      "رمز عبور خود را وارد کنید",
      "أدخل كلمة المرور",
      "Introduce tu contraseña",
    ],
    "Enter your full name": [
      "نام کامل خود را وارد کنید",
      "أدخل اسمك الكامل",
      "Introduce tu nombre completo",
    ],
    "Activate your account": [
      "حساب خود را فعال کنید",
      "فعّل حسابك",
      "Activa tu cuenta",
    ],
    "Account Type": ["نوع حساب", "نوع الحساب", "Tipo de cuenta"],
    Beneficiary: ["وارث", "مستفيد", "Beneficiario"],
    Lawyer: ["وکیل", "محامٍ", "Abogado"],
    "Activation Token": [
      "توکن فعال‌سازی",
      "رمز التفعيل",
      "Token de activación",
    ],
    "Create Password": [
      "ایجاد رمز عبور",
      "إنشاء كلمة مرور",
      "Crear contraseña",
    ],
    "Confirm Password": [
      "تأیید رمز عبور",
      "تأكيد كلمة المرور",
      "Confirmar contraseña",
    ],
    "Confirm New Password": [
      "تأیید رمز عبور جدید",
      "تأكيد كلمة المرور الجديدة",
      "Confirmar nueva contraseña",
    ],
    "YOUR PRIVATE WORKSPACE": [
      "فضای کاری خصوصی شما",
      "مساحة عملك الخاصة",
      "TU ESPACIO PRIVADO",
    ],
    Dashboard: ["داشبورد", "لوحة التحكم", "Panel"],
    OVERVIEW: ["نمای کلی", "نظرة عامة", "RESUMEN"],
    "Welcome back,": ["خوش برگشتید،", "مرحبًا بعودتك،", "Bienvenido de nuevo,"],
    "Here's an overview of your LEGACY account.": [
      "مروری بر حساب LEGACY شما.",
      "إليك نظرة عامة على حسابك في LEGACY.",
      "Aquí tienes un resumen de tu cuenta LEGACY.",
    ],
    "ACCOUNT ROLE": ["نقش حساب", "دور الحساب", "ROL DE CUENTA"],
    "Total Assets": ["مجموع دارایی‌ها", "إجمالي الأصول", "Activos totales"],
    "Assets in your account": [
      "دارایی‌های موجود در حساب شما",
      "الأصول في حسابك",
      "Activos en tu cuenta",
    ],
    "People assigned to assets": [
      "افراد تعیین‌شده برای دارایی‌ها",
      "الأشخاص المرتبطون بالأصول",
      "Personas asignadas a los activos",
    ],
    "Transfer requests": [
      "درخواست‌های انتقال",
      "طلبات النقل",
      "Solicitudes de transferencia",
    ],
    "Based on registered assets": [
      "بر اساس دارایی‌های ثبت‌شده",
      "استنادًا إلى الأصول المسجلة",
      "Según los activos registrados",
    ],
    "GET STARTED": ["شروع کنید", "ابدأ", "PRIMEROS PASOS"],
    "Your Workspace": ["فضای کاری شما", "مساحة عملك", "Tu espacio de trabajo"],
    "Explore Assets": [
      "مشاهده دارایی‌ها",
      "استعراض الأصول",
      "Explorar activos",
    ],
    SECURITY: ["امنیت", "الأمان", "SEGURIDAD"],
    "Your account is active": [
      "حساب شما فعال است",
      "حسابك نشط",
      "Tu cuenta está activa",
    ],
    "Your dashboard is connected to your authenticated account session.": [
      "داشبورد به نشست احراز هویت‌شده حساب شما متصل است.",
      "لوحة التحكم متصلة بجلسة حسابك الموثّقة.",
      "Tu panel está conectado a una sesión autenticada.",
    ],
    "SESSION ACTIVE": ["نشست فعال", "الجلسة نشطة", "SESIÓN ACTIVA"],
    "ESTATE MANAGEMENT": [
      "مدیریت دارایی‌ها",
      "إدارة التركات",
      "GESTIÓN PATRIMONIAL",
    ],
    "Manage Your Assets": [
      "مدیریت دارایی‌های خود",
      "إدارة أصولك",
      "Gestiona tus activos",
    ],
    "YOUR ESTATE": ["دارایی‌های شما", "تركتك", "TU PATRIMONIO"],
    "ASSET REGISTRATION": ["ثبت دارایی", "تسجيل الأصول", "REGISTRO DE ACTIVOS"],
    "Register a New Asset": [
      "ثبت دارایی جدید",
      "تسجيل أصل جديد",
      "Registrar un nuevo activo",
    ],
    "Add an asset to your digital estate.": [
      "یک دارایی به مجموعه میراث دیجیتال خود اضافه کنید.",
      "أضف أصلًا إلى تركتك الرقمية.",
      "Añade un activo a tu patrimonio digital.",
    ],
    "Asset Name": ["نام دارایی", "اسم الأصل", "Nombre del activo"],
    "Asset Type": ["نوع دارایی", "نوع الأصل", "Tipo de activo"],
    "Select asset type": [
      "نوع دارایی را انتخاب کنید",
      "اختر نوع الأصل",
      "Selecciona el tipo de activo",
    ],
    "Real Estate": ["املاک", "عقارات", "Bienes raíces"],
    Vehicle: ["وسیله نقلیه", "مركبة", "Vehículo"],
    Investment: ["سرمایه‌گذاری", "استثمار", "Inversión"],
    Business: ["کسب‌وکار", "أعمال", "Negocio"],
    "Personal Property": ["اموال شخصی", "ممتلكات شخصية", "Bienes personales"],
    Other: ["سایر", "أخرى", "Otro"],
    "Estimated Value ($)": [
      "ارزش تخمینی ($)",
      "القيمة التقديرية ($)",
      "Valor estimado ($)",
    ],
    Description: ["توضیحات", "الوصف", "Descripción"],
    "INHERITANCE DISTRIBUTION": [
      "تقسیم میراث",
      "توزيع الميراث",
      "DISTRIBUCIÓN DE HERENCIA",
    ],
    "Assign Beneficiaries": [
      "تعیین وارثان",
      "تعيين المستفيدين",
      "Asignar beneficiarios",
    ],
    "Select Asset": ["انتخاب دارایی", "اختر أصلًا", "Seleccionar activo"],
    "Choose an asset": [
      "یک دارایی انتخاب کنید",
      "اختر أصلًا",
      "Elige un activo",
    ],
    "Select Beneficiary": [
      "انتخاب وارث",
      "اختر مستفيدًا",
      "Seleccionar beneficiario",
    ],
    "Choose a beneficiary": [
      "یک وارث انتخاب کنید",
      "اختر مستفيدًا",
      "Elige un beneficiario",
    ],
    "Share Percentage (%)": [
      "درصد سهم (%)",
      "نسبة الحصة (%)",
      "Porcentaje de participación (%)",
    ],
    "Current Allocation": [
      "تخصیص فعلی",
      "التوزيع الحالي",
      "Distribución actual",
    ],
    "Select an asset to view its beneficiaries.": [
      "برای مشاهده وارثان، یک دارایی انتخاب کنید.",
      "اختر أصلًا لعرض المستفيدين.",
      "Selecciona un activo para ver sus beneficiarios.",
    ],
    "ESTATE OVERVIEW": [
      "نمای کلی دارایی‌ها",
      "نظرة عامة على التركة",
      "RESUMEN PATRIMONIAL",
    ],
    "Registered Assets": [
      "دارایی‌های ثبت‌شده",
      "الأصول المسجلة",
      "Activos registrados",
    ],
    "Review the assets currently registered in your estate.": [
      "دارایی‌های ثبت‌شده در مجموعه خود را بررسی کنید.",
      "راجع الأصول المسجلة حاليًا في تركتك.",
      "Revisa los activos registrados actualmente.",
    ],
    "Loading assets...": [
      "در حال بارگذاری دارایی‌ها...",
      "جارٍ تحميل الأصول...",
      "Cargando activos...",
    ],
    "No Assets Registered": [
      "هیچ دارایی ثبت نشده است",
      "لا توجد أصول مسجلة",
      "No hay activos registrados",
    ],
    "Your registered assets will appear here.": [
      "دارایی‌های ثبت‌شده شما اینجا نمایش داده می‌شوند.",
      "ستظهر أصولك المسجلة هنا.",
      "Aquí aparecerán tus activos registrados.",
    ],
    "LEGACY — Digital Inheritance Management": [
      "LEGACY — مدیریت میراث دیجیتال",
      "LEGACY — إدارة الميراث الرقمي",
      "LEGACY — Gestión de herencia digital",
    ],
    "Educational prototype · Not a legal service": [
      "نمونه آموزشی · فاقد خدمات حقوقی",
      "نموذج تعليمي · ليس خدمة قانونية",
      "Prototipo educativo · No es un servicio legal",
    ],
    "ACCOUNT MANAGEMENT": ["مدیریت حساب", "إدارة الحساب", "GESTIÓN DE CUENTAS"],
    "Manage Beneficiaries": [
      "مدیریت وارثان",
      "إدارة المستفيدين",
      "Gestionar beneficiarios",
    ],
    "Organize the people associated with your registered assets.": [
      "افراد مرتبط با دارایی‌های ثبت‌شده خود را سازمان‌دهی کنید.",
      "نظّم الأشخاص المرتبطين بأصولك المسجلة.",
      "Organiza a las personas asociadas a tus activos registrados.",
    ],
    "NEW BENEFICIARY": ["وارث جدید", "مستفيد جديد", "NUEVO BENEFICIARIO"],
    "Add a Beneficiary": ["افزودن وارث", "إضافة مستفيد", "Añadir beneficiario"],
    "YOUR NETWORK": ["شبکه شما", "شبكتك", "TU RED"],
    "Registered Beneficiaries": [
      "وارثان ثبت‌شده",
      "المستفيدون المسجلون",
      "Beneficiarios registrados",
    ],
    "Loading beneficiaries...": [
      "در حال بارگذاری وارثان...",
      "جارٍ تحميل المستفيدين...",
      "Cargando beneficiarios...",
    ],
    "No Beneficiaries Yet": [
      "هنوز وارثی ثبت نشده است",
      "لا يوجد مستفيدون بعد",
      "Aún no hay beneficiarios",
    ],
    "Add a beneficiary to start building your inheritance network.": [
      "برای ساخت شبکه میراث خود، یک وارث اضافه کنید.",
      "أضف مستفيدًا لبدء بناء شبكة ميراثك.",
      "Añade un beneficiario para empezar a crear tu red de herencia.",
    ],
    "YOUR RECORDS": ["اسناد شما", "سجلاتك", "TUS REGISTROS"],
    "Important Documents": [
      "اسناد مهم",
      "مستندات مهمة",
      "Documentos importantes",
    ],
    "Add a document record": [
      "افزودن سابقه سند",
      "إضافة سجل مستند",
      "Añadir registro de documento",
    ],
    "Document title": ["عنوان سند", "عنوان المستند", "Título del documento"],
    "Related asset (optional)": [
      "دارایی مرتبط (اختیاری)",
      "الأصل المرتبط (اختياري)",
      "Activo relacionado (opcional)",
    ],
    "General document": ["سند عمومی", "مستند عام", "Documento general"],
    "Document type": ["نوع سند", "نوع المستند", "Tipo de documento"],
    Property: ["ملک", "ملكية", "Propiedad"],
    Financial: ["مالی", "مالي", "Financiero"],
    Legal: ["حقوقی", "قانوني", "Legal"],
    Identity: ["هویتی", "هوية", "Identidad"],
    Insurance: ["بیمه", "تأمين", "Seguro"],
    "Document link (optional)": [
      "پیوند سند (اختیاری)",
      "رابط المستند (اختياري)",
      "Enlace del documento (opcional)",
    ],
    "Document register": [
      "فهرست اسناد",
      "سجل المستندات",
      "Registro de documentos",
    ],
    "Loading records...": [
      "در حال بارگذاری سوابق...",
      "جارٍ تحميل السجلات...",
      "Cargando registros...",
    ],
    ACCOUNTABILITY: ["پاسخ‌گویی", "المساءلة", "RESPONSABILIDAD"],
    "Activity History": [
      "تاریخچه فعالیت‌ها",
      "سجل النشاطات",
      "Historial de actividad",
    ],
    "Loading activity...": [
      "در حال بارگذاری فعالیت‌ها...",
      "جارٍ تحميل النشاطات...",
      "Cargando actividad...",
    ],
    MANAGEMENT: ["مدیریت", "الإدارة", "GESTIÓN"],
    "TRANSFER WORKFLOW": [
      "فرایند انتقال",
      "سير عملية النقل",
      "FLUJO DE TRANSFERENCIA",
    ],
    "Manage Requests": [
      "مدیریت درخواست‌ها",
      "إدارة الطلبات",
      "Gestionar solicitudes",
    ],
    "Review, verify, and track asset-related inheritance requests.": [
      "درخواست‌های میراث مرتبط با دارایی‌ها را بررسی، تأیید و پیگیری کنید.",
      "راجع طلبات الميراث المرتبطة بالأصول وتحقق منها وتابعها.",
      "Revisa, verifica y sigue las solicitudes de herencia relacionadas con activos.",
    ],
    Pending: ["در انتظار", "قيد الانتظار", "Pendiente"],
    Approved: ["تأییدشده", "تمت الموافقة", "Aprobada"],
    Rejected: ["ردشده", "مرفوض", "Rechazada"],
    "BENEFICIARY ACTION": [
      "اقدام وارث",
      "إجراء المستفيد",
      "ACCIÓN DEL BENEFICIARIO",
    ],
    "Create a Request": ["ایجاد درخواست", "إنشاء طلب", "Crear solicitud"],
    "Submit a request concerning an asset assigned to you.": [
      "درخواستی درباره دارایی تخصیص‌یافته به خود ثبت کنید.",
      "قدّم طلبًا بخصوص أصل مخصص لك.",
      "Envía una solicitud sobre un activo asignado a ti.",
    ],
    "Asset ID": ["شناسه دارایی", "معرّف الأصل", "ID del activo"],
    "Request Details": [
      "جزئیات درخواست",
      "تفاصيل الطلب",
      "Detalles de la solicitud",
    ],
    "REQUEST REGISTER": [
      "فهرست درخواست‌ها",
      "سجل الطلبات",
      "REGISTRO DE SOLICITUDES",
    ],
    "All Requests": ["همه درخواست‌ها", "جميع الطلبات", "Todas las solicitudes"],
    "View and manage submitted requests.": [
      "درخواست‌های ثبت‌شده را مشاهده و مدیریت کنید.",
      "اعرض الطلبات المقدمة وأدرها.",
      "Consulta y gestiona las solicitudes enviadas.",
    ],
    "All Statuses": ["همه وضعیت‌ها", "جميع الحالات", "Todos los estados"],
    "Under Review": ["در حال بررسی", "قيد المراجعة", "En revisión"],
    Executed: ["اجراشده", "تم التنفيذ", "Ejecutada"],
    "INHERITANCE MANAGEMENT": [
      "مدیریت میراث",
      "إدارة الميراث",
      "GESTIÓN DE HERENCIA",
    ],
    "ASSET CONTROL": ["کنترل دارایی", "التحكم بالأصول", "CONTROL DE ACTIVOS"],
    "Define Transfer Conditions": [
      "تعریف شرایط انتقال",
      "تحديد شروط النقل",
      "Definir condiciones de transferencia",
    ],
    "Choose the conditions that must be met before an asset transfer can proceed.":
      [
        "شرایطی را تعیین کنید که پیش از انتقال دارایی باید محقق شوند.",
        "حدّد الشروط التي يجب استيفاؤها قبل إتمام نقل الأصل.",
        "Define las condiciones que deben cumplirse antes de transferir un activo.",
      ],
    "Transfer Conditions": [
      "شرایط انتقال",
      "شروط النقل",
      "Condiciones de transferencia",
    ],
    "Invite a Lawyer": ["دعوت از وکیل", "دعوة محامٍ", "Invitar a un abogado"],
    "Lawyer Full Name": [
      "نام کامل وکیل",
      "الاسم الكامل للمحامي",
      "Nombre completo del abogado",
    ],
    "Lawyer Email": [
      "ایمیل وکیل",
      "البريد الإلكتروني للمحامي",
      "Correo del abogado",
    ],
    "Share this token securely. It expires in 24 hours.": [
      "این توکن را به‌صورت امن به اشتراک بگذارید. اعتبار آن ۲۴ ساعت است.",
      "شارك هذا الرمز بأمان. تنتهي صلاحيته خلال ٢٤ ساعة.",
      "Comparte este token de forma segura. Caduca en 24 horas.",
    ],
    "Assign a Lawyer": ["تخصیص وکیل", "تعيين محامٍ", "Asignar abogado"],
    "Available Lawyers": [
      "وکلای در دسترس",
      "المحامون المتاحون",
      "Abogados disponibles",
    ],
    "Select a lawyer": [
      "یک وکیل انتخاب کنید",
      "اختر محاميًا",
      "Selecciona un abogado",
    ],
    "Assigned Lawyers": [
      "وکلای تخصیص‌یافته",
      "المحامون المعينون",
      "Abogados asignados",
    ],
    "PERSONAL INFORMATION": [
      "اطلاعات شخصی",
      "المعلومات الشخصية",
      "INFORMACIÓN PERSONAL",
    ],
    "Manage your account": ["مدیریت حساب", "إدارة حسابك", "Gestiona tu cuenta"],
    "View and update your LEGACY account information.": [
      "اطلاعات حساب LEGACY خود را مشاهده و به‌روزرسانی کنید.",
      "اعرض معلومات حسابك في LEGACY وحدّثها.",
      "Consulta y actualiza la información de tu cuenta LEGACY.",
    ],
    "Account Details": [
      "جزئیات حساب",
      "تفاصيل الحساب",
      "Detalles de la cuenta",
    ],
    "Your personal account information.": [
      "اطلاعات حساب شخصی شما.",
      "معلومات حسابك الشخصي.",
      "Información personal de tu cuenta.",
    ],
    "Loading...": ["در حال بارگذاری...", "جارٍ التحميل...", "Cargando..."],
    "Loading role...": [
      "در حال بارگذاری نقش...",
      "جارٍ تحميل الدور...",
      "Cargando rol...",
    ],
    "Edit Personal Information": [
      "ویرایش اطلاعات شخصی",
      "تعديل المعلومات الشخصية",
      "Editar información personal",
    ],
    "Update the name associated with your account.": [
      "نام مرتبط با حساب خود را به‌روزرسانی کنید.",
      "حدّث الاسم المرتبط بحسابك.",
      "Actualiza el nombre asociado a tu cuenta.",
    ],
    "Change Password": [
      "تغییر رمز عبور",
      "تغيير كلمة المرور",
      "Cambiar contraseña",
    ],
    "Keep your account protected with a strong password.": [
      "با رمز عبوری قوی از حساب خود محافظت کنید.",
      "احمِ حسابك بكلمة مرور قوية.",
      "Protege tu cuenta con una contraseña segura.",
    ],
    "Current Password": [
      "رمز عبور فعلی",
      "كلمة المرور الحالية",
      "Contraseña actual",
    ],
    "New Password": [
      "رمز عبور جدید",
      "كلمة المرور الجديدة",
      "Nueva contraseña",
    ],
    "Sign Out": ["خروج از حساب", "تسجيل الخروج", "Cerrar sesión"],
    "Sign out of your LEGACY account on this device.": [
      "از حساب LEGACY خود در این دستگاه خارج شوید.",
      "سجّل الخروج من حساب LEGACY على هذا الجهاز.",
      "Cierra la sesión de LEGACY en este dispositivo.",
    ],
    "SYSTEM ADMINISTRATION": [
      "مدیریت سیستم",
      "إدارة النظام",
      "ADMINISTRACIÓN DEL SISTEMA",
    ],
    "Administrator Overview": [
      "نمای کلی مدیر",
      "نظرة عامة للمسؤول",
      "Resumen del administrador",
    ],
    "Refresh data": [
      "به‌روزرسانی داده‌ها",
      "تحديث البيانات",
      "Actualizar datos",
    ],
    "Registered users": [
      "کاربران ثبت‌شده",
      "المستخدمون المسجلون",
      "Usuarios registrados",
    ],
    Owners: ["مالکان", "المالكون", "Propietarios"],
    "All requests": ["همه درخواست‌ها", "جميع الطلبات", "Todas las solicitudes"],
    "Awaiting action": [
      "در انتظار اقدام",
      "بانتظار الإجراء",
      "Pendiente de acción",
    ],
    "Executed transfers": [
      "انتقال‌های اجراشده",
      "عمليات النقل المنفذة",
      "Transferencias ejecutadas",
    ],
    "SYSTEM ACCOUNTABILITY": [
      "پاسخ‌گویی سیستم",
      "مساءلة النظام",
      "RESPONSABILIDAD DEL SISTEMA",
    ],
    "Refresh log": ["به‌روزرسانی گزارش", "تحديث السجل", "Actualizar registro"],
    "All platform activity": [
      "همه فعالیت‌های پلتفرم",
      "جميع أنشطة المنصة",
      "Toda la actividad de la plataforma",
    ],
    Action: ["عملیات", "الإجراء", "Acción"],
    Details: ["جزئیات", "التفاصيل", "Detalles"],
    User: ["کاربر", "المستخدم", "Usuario"],
    Date: ["تاریخ", "التاريخ", "Fecha"],
    "No platform activity has been recorded yet.": [
      "هنوز فعالیتی در پلتفرم ثبت نشده است.",
      "لم يتم تسجيل أي نشاط على المنصة بعد.",
      "Aún no se ha registrado actividad en la plataforma.",
    ],
    "ADMINISTRATOR SETTINGS": [
      "تنظیمات مدیر",
      "إعدادات المسؤول",
      "AJUSTES DEL ADMINISTRADOR",
    ],
    "Administrator Profile": [
      "پروفایل مدیر",
      "ملف المسؤول",
      "Perfil del administrador",
    ],
    "Manage your administrator identity and account security.": [
      "هویت مدیریتی و امنیت حساب خود را مدیریت کنید.",
      "أدر هويتك الإدارية وأمان حسابك.",
      "Gestiona tu identidad de administrador y la seguridad de tu cuenta.",
    ],
    "Account ID": ["شناسه حساب", "معرّف الحساب", "ID de cuenta"],
    "Account Created": [
      "تاریخ ایجاد حساب",
      "تاريخ إنشاء الحساب",
      "Cuenta creada",
    ],
    "Account Status": ["وضعیت حساب", "حالة الحساب", "Estado de la cuenta"],
    Active: ["فعال", "نشط", "Activo"],
    "Not a legal service": [
      "خدمات حقوقی ارائه نمی‌شود",
      "ليست خدمة قانونية",
      "No es un servicio legal",
    ],
    Language: ["زبان", "اللغة", "Idioma"],
    "Open navigation": ["باز کردن منو", "فتح القائمة", "Abrir navegación"],
    "Close navigation": ["بستن منو", "إغلاق القائمة", "Cerrar navegación"],
    EN: ["EN", "EN", "EN"],
    FA: ["فا", "فا", "FA"],
    AR: ["عر", "عر", "AR"],
    ES: ["ES", "ES", "ES"],
  };

  // Core navigation labels translated for the five additional language choices.
  // Longer page copy is still being localized in the page dictionaries.
  // Second dictionary: English text -> [Persian, Arabic, Spanish] for navigation and shared labels.
  const additionalTranslations = {
    "Your Assigned Assets": [
      "دارایی\u200cهای تخصیص\u200cیافته به شما",
      "الأصول المخصصة لك",
      "Tus activos asignados",
    ],
    "This share cannot be changed while the beneficiary has an active transfer request.":
      [
        "تا زمانی که وارث درخواست انتقال فعالی دارد، نمی\u200cتوان این سهم را تغییر داد.",
        "لا يمكن تغيير هذه الحصة ما دام لدى المستفيد طلب نقل نشط.",
        "Esta participación no se puede cambiar mientras el beneficiario tenga una solicitud de transferencia activa.",
      ],
    "ADMIN ROLE GRANTED": [
      "اعطای نقش مدیر سامانه",
      "منح دور مسؤول النظام",
      "ROL DE ADMINISTRADOR CONCEDIDO",
    ],
    "ADMIN ROLE RESTORED": [
      "بازیابی نقش مدیر سامانه",
      "استعادة دور مسؤول النظام",
      "ROL DE ADMINISTRADOR RESTAURADO",
    ],
    "BENEFICIARY SHARE UPDATED": [
      "به\u200cروزرسانی سهم وارث",
      "تم تحديث حصة المستفيد",
      "PARTICIPACIÓN ACTUALIZADA",
    ],
    "BENEFICIARY CREATED": [
      "ایجاد وارث",
      "إنشاء مستفيد",
      "BENEFICIARIO CREADO",
    ],
    "ACCOUNT ACTIVATED": [
      "فعال\u200cسازی حساب",
      "تفعيل الحساب",
      "CUENTA ACTIVADA",
    ],
    "LAWYER INVITED": ["دعوت از وکیل", "دعوة محامٍ", "ABOGADO INVITADO"],
    "LAWYER ACCOUNT ACTIVATED": [
      "فعال\u200cسازی حساب وکیل",
      "تفعيل حساب المحامي",
      "CUENTA DE ABOGADO ACTIVADA",
    ],
    "LAWYER ASSIGNED": ["تخصیص وکیل", "تعيين محامٍ", "ABOGADO ASIGNADO"],
    "LAWYER REMOVED": ["حذف وکیل", "إزالة المحامي", "ABOGADO ELIMINADO"],
    "REQUEST CREATED": ["ایجاد درخواست", "إنشاء طلب", "SOLICITUD CREADA"],
    "REQUEST REVIEWED": ["بررسی درخواست", "مراجعة الطلب", "SOLICITUD REVISADA"],
    "REQUEST LAWYER VERIFIED": [
      "تأیید وکیل برای درخواست",
      "تحقق المحامي من الطلب",
      "SOLICITUD VERIFICADA POR ABOGADO",
    ],
    "REQUEST ADMIN APPROVED": [
      "تأیید مدیر برای درخواست",
      "موافقة المسؤول على الطلب",
      "SOLICITUD APROBADA POR ADMINISTRADOR",
    ],
    "OWNERSHIP TRANSFER EXECUTED": [
      "اجرای انتقال مالکیت",
      "تنفيذ نقل الملكية",
      "TRANSFERENCIA DE PROPIEDAD EJECUTADA",
    ],
    "DOCUMENT UPLOADED": ["بارگذاری سند", "تحميل مستند", "DOCUMENTO SUBIDO"],
    "DOCUMENT ADDED": ["افزودن سند", "إضافة مستند", "DOCUMENTO AÑADIDO"],
    "DOCUMENT REVIEWED": ["بررسی سند", "مراجعة المستند", "DOCUMENTO REVISADO"],
    "DOCUMENT DELETED": [
      "حذف سابقه سند",
      "حذف سجل المستند",
      "REGISTRO DE DOCUMENTO ELIMINADO",
    ],
    "TRANSFER RULES UPDATED": [
      "به\u200cروزرسانی قوانین انتقال",
      "تحديث قواعد النقل",
      "REGLAS DE TRANSFERENCIA ACTUALIZADAS",
    ],
    "BENEFICIARY APPROVED": [
      "تأیید وارث",
      "موافقة المستفيد",
      "BENEFICIARIO APROBÓ",
    ],
    "BENEFICIARY REJECTED": ["رد وارث", "رفض المستفيد", "BENEFICIARIO RECHAZÓ"],
    "Administrator boundaries": [
      "حدود دسترسی مدیر",
      "حدود صلاحيات المسؤول",
      "Límites del administrador",
    ],
    "Loading system health…": [
      "در حال بارگذاری وضعیت سامانه…",
      "جارٍ تحميل حالة النظام…",
      "Cargando el estado del sistema…",
    ],
    "No activity data available.": [
      "اطلاعاتی از فعالیت در دسترس نیست.",
      "لا تتوفر بيانات عن النشاط.",
      "No hay datos de actividad disponibles.",
    ],
    "Beneficiary assignment not found.": [
      "تخصیص وارث پیدا نشد.",
      "لم يتم العثور على تخصيص المستفيد.",
      "No se encontró la asignación del beneficiario.",
    ],
    "The allocation cannot be reduced below the share already transferred.": [
      "سهم تخصیص\u200cیافته را نمی\u200cتوان کمتر از مقداری کرد که قبلاً منتقل شده است.",
      "لا يمكن خفض الحصة إلى أقل من الجزء الذي تم تحويله بالفعل.",
      "La asignación no puede reducirse por debajo de la parte ya transferida.",
    ],
    "Beneficiary share updated successfully.": [
      "سهم وارث با موفقیت به\u200cروزرسانی شد.",
      "تم تحديث حصة المستفيد بنجاح.",
      "La participación del beneficiario se actualizó correctamente.",
    ],
    "Could not update beneficiary share.": [
      "به\u200cروزرسانی سهم وارث ممکن نشد.",
      "تعذر تحديث حصة المستفيد.",
      "No se pudo actualizar la participación del beneficiario.",
    ],
    "Admin Guide": ["راهنمای مدیر", "دليل المسؤول", "Guía del administrador"],
    "System Health": ["سلامت سامانه", "سلامة النظام", "Estado del sistema"],
    "ADMINISTRATOR HANDBOOK": [
      "راهنمای مدیر سامانه",
      "دليل مسؤول النظام",
      "MANUAL DEL ADMINISTRADOR",
    ],
    "How to monitor the platform safely and understand each administrator workspace.":
      [
        "چگونه سامانه را به\u200cصورت ایمن پایش کنید و با بخش\u200cهای مدیریتی آشنا شوید.",
        "كيفية مراقبة المنصة بأمان وفهم أقسام مسؤول النظام.",
        "Cómo supervisar la plataforma de forma segura y comprender cada área de administración.",
      ],
    "This guide is for administrator accounts only.": [
      "این راهنما فقط برای حساب\u200cهای مدیر سامانه است.",
      "هذا الدليل مخصص لحسابات مسؤول النظام فقط.",
      "Esta guía es solo para cuentas de administrador.",
    ],
    "System Overview": [
      "نمای کلی سامانه",
      "نظرة عامة على النظام",
      "Resumen del sistema",
    ],
    "Review platform-wide counts for users, owners, beneficiaries, lawyers, registered assets, requests awaiting action, and completed transfers. The tables show read-only operational records; they do not grant access to change an owner's estate.":
      [
        "تعداد کاربران، مالکان، وارثان، وکلا، دارایی\u200cهای ثبت\u200cشده، درخواست\u200cهای در انتظار اقدام و انتقال\u200cهای تکمیل\u200cشده را در سطح سامانه بررسی کنید. جدول\u200cها فقط سوابق عملیاتی را نمایش می\u200cدهند و اجازه تغییر دارایی\u200cهای مالک را نمی\u200cدهند.",
        "راجع أعداد المستخدمين والمالكين والمستفيدين والمحامين والأصول المسجلة والطلبات التي تنتظر إجراءً والتحويلات المكتملة على مستوى المنصة. تعرض الجداول سجلات تشغيلية للقراءة فقط ولا تمنح صلاحية تغيير تركة المالك.",
        "Consulta los totales de usuarios, propietarios, beneficiarios, abogados, activos registrados, solicitudes pendientes y transferencias completadas. Las tablas son de solo lectura y no permiten modificar el patrimonio de un propietario.",
      ],
    "Run the read-only database integrity and foreign-key checks. A healthy result means SQLite reports an intact database and no foreign-key violations were found. This check is not a security audit, backup, or disaster-recovery test.":
      [
        "بررسی\u200cهای فقط\u200cخواندنی یکپارچگی پایگاه داده و کلیدهای خارجی را اجرا کنید. نتیجه سالم یعنی SQLite پایگاه داده را بدون نقص گزارش کرده و تخلفی در کلیدهای خارجی نیافته است. این بررسی جایگزین ممیزی امنیتی، پشتیبان\u200cگیری یا آزمون بازیابی بحران نیست.",
        "شغّل فحوصات سلامة قاعدة البيانات والمفاتيح الخارجية للقراءة فقط. تعني النتيجة السليمة أن SQLite وجد قاعدة البيانات سليمة ولم يعثر على مخالفات للمفاتيح الخارجية. لا يُعد هذا الفحص تدقيقًا أمنيًا أو نسخة احتياطية أو اختبارًا للتعافي من الكوارث.",
        "Ejecuta comprobaciones de solo lectura de integridad de la base de datos y claves externas. Un resultado correcto significa que SQLite detecta una base íntegra y ninguna infracción de claves externas. No sustituye una auditoría de seguridad, una copia de seguridad ni una prueba de recuperación.",
      ],
    "Use the audit log to review who performed recorded actions, what action was recorded, the details, and when it happened. Preserve the original event context when investigating an issue. Email addresses, record IDs, certificate numbers, and hashes remain identifiers.":
      [
        "از گزارش رویدادها برای بررسی انجام\u200cدهنده، نوع اقدام، جزئیات و زمان هر رویداد استفاده کنید. هنگام بررسی مشکل، زمینه اصلی رویداد را حفظ کنید. نشانی\u200cهای ایمیل، شناسه سوابق، شماره گواهی\u200cها و هش\u200cها شناسه باقی می\u200cمانند.",
        "استخدم سجل التدقيق لمعرفة من نفّذ الإجراء المسجل وما الإجراء وتفاصيله ووقت حدوثه. حافظ على سياق الحدث الأصلي عند التحقيق في مشكلة. تظل عناوين البريد ومعرّفات السجلات وأرقام الشهادات وقيم التجزئة معرّفات كما هي.",
        "Usa el registro de auditoría para revisar quién realizó cada acción, qué se registró, sus detalles y cuándo ocurrió. Conserva el contexto original al investigar un problema. Las direcciones de correo, los ID, los números de certificado y los hashes siguen siendo identificadores.",
      ],
    "Review your administrator account details and update the profile fields provided by the application. Keep your sign-in credentials private and sign out on shared devices.":
      [
        "اطلاعات حساب مدیر خود را بررسی و فیلدهای قابل ویرایش را به\u200cروزرسانی کنید. اطلاعات ورود را محرمانه نگه دارید و در دستگاه\u200cهای مشترک از حساب خارج شوید.",
        "راجع بيانات حساب المسؤول وحدّث حقول الملف الشخصي التي يتيحها التطبيق. حافظ على سرية بيانات الدخول وسجّل الخروج من الأجهزة المشتركة.",
        "Revisa los datos de tu cuenta de administrador y actualiza los campos disponibles. Mantén privadas tus credenciales y cierra sesión en dispositivos compartidos.",
      ],
    "Administrator access is separate from Owner, Beneficiary, and Lawyer access. In this prototype, administrators monitor system records; they do not create assets, change beneficiary shares, approve on behalf of beneficiaries, or execute ownership transfers unless a specific workflow explicitly requests administrator approval.":
      [
        "دسترسی مدیر از دسترسی مالک، وارث و وکیل جداست. در این نمونه، مدیر سوابق سامانه را پایش می\u200cکند؛ دارایی ایجاد نمی\u200cکند، سهم وارثان را تغییر نمی\u200cدهد، به\u200cجای وارثان تأیید نمی\u200cکند و انتقال مالکیت را اجرا نمی\u200cکند؛ مگر آنکه یک فرایند مشخص صریحاً تأیید مدیر را لازم بداند.",
        "صلاحيات المسؤول منفصلة عن صلاحيات المالك والمستفيد والمحامي. في هذا النموذج، يراقب المسؤول سجلات النظام؛ ولا ينشئ الأصول أو يغيّر حصص المستفيدين أو يوافق نيابة عنهم أو ينفّذ نقل الملكية إلا إذا طلب سير عمل محدد موافقة المسؤول صراحةً.",
        "El acceso de administrador es independiente del de propietario, beneficiario y abogado. En este prototipo, el administrador supervisa los registros: no crea activos, cambia participaciones, aprueba en nombre de beneficiarios ni ejecuta transferencias, salvo que un flujo solicite expresamente su aprobación.",
      ],
    "READ-ONLY DIAGNOSTICS": [
      "عیب\u200cیابی فقط\u200cخواندنی",
      "تشخيصات للقراءة فقط",
      "DIAGNÓSTICO DE SOLO LECTURA",
    ],
    "Basic application and database checks. These checks do not replace backups or a full security review.":
      [
        "بررسی\u200cهای پایه برنامه و پایگاه داده. این بررسی\u200cها جایگزین پشتیبان\u200cگیری یا ارزیابی کامل امنیتی نیستند.",
        "فحوصات أساسية للتطبيق وقاعدة البيانات. لا تحل هذه الفحوصات محل النسخ الاحتياطية أو المراجعة الأمنية الكاملة.",
        "Comprobaciones básicas de la aplicación y la base de datos. No sustituyen las copias de seguridad ni una revisión de seguridad completa.",
      ],
    "Overall status": ["وضعیت کلی", "الحالة العامة", "Estado general"],
    "Database integrity": [
      "یکپارچگی پایگاه داده",
      "سلامة قاعدة البيانات",
      "Integridad de la base de datos",
    ],
    "Foreign-key violations": [
      "تخلف\u200cهای کلید خارجی",
      "مخالفات المفاتيح الخارجية",
      "Infracciones de claves externas",
    ],
    "Invitation services": [
      "سرویس\u200cهای دعوت\u200cنامه",
      "خدمات الدعوات",
      "Servicios de invitación",
    ],
    "Latest recorded activity": [
      "آخرین فعالیت ثبت\u200cشده",
      "أحدث نشاط مسجل",
      "Última actividad registrada",
    ],
    "What these checks mean": [
      "معنای این بررسی\u200cها",
      "ما تعنيه هذه الفحوصات",
      "Qué significan estas comprobaciones",
    ],
    "Database integrity checks whether SQLite can read the database consistently. Foreign-key checks report references that do not point to valid related records. Invitation checks confirm the invitation tables exist; they do not test email delivery or token activation.":
      [
        "بررسی یکپارچگی مشخص می\u200cکند SQLite می\u200cتواند پایگاه داده را به\u200cصورت سازگار بخواند یا نه. بررسی کلید خارجی ارجاع\u200cهایی را گزارش می\u200cکند که به رکورد مرتبط معتبر اشاره ندارند. بررسی دعوت\u200cنامه فقط وجود جدول\u200cها را تأیید می\u200cکند و ارسال ایمیل یا فعال\u200cسازی توکن را آزمایش نمی\u200cکند.",
        "يتحقق فحص سلامة قاعدة البيانات مما إذا كان SQLite يستطيع قراءتها بصورة متسقة. ويبلغ فحص المفاتيح الخارجية عن المراجع التي لا تشير إلى سجلات مرتبطة صالحة. يؤكد فحص الدعوات وجود الجداول فقط ولا يختبر إرسال البريد أو تفعيل الرمز.",
        "La comprobación de integridad verifica que SQLite pueda leer la base de datos de forma coherente. La comprobación de claves externas detecta referencias sin registros relacionados válidos. La comprobación de invitaciones solo confirma que existen las tablas; no prueba el envío de correo ni la activación de tokens.",
      ],
    Healthy: ["سالم", "سليم", "Correcto"],
    "Needs attention": ["نیازمند بررسی", "يتطلب الانتباه", "Requiere atención"],
    "Running read-only checks…": [
      "در حال اجرای بررسی\u200cهای فقط\u200cخواندنی…",
      "جارٍ تشغيل الفحوصات للقراءة فقط…",
      "Ejecutando comprobaciones de solo lectura…",
    ],
    "System checks completed. This is a limited diagnostic, not a complete security audit.":
      [
        "بررسی\u200cهای سامانه تکمیل شد. این یک عیب\u200cیابی محدود است، نه ممیزی کامل امنیتی.",
        "اكتملت فحوصات النظام. هذا تشخيص محدود وليس تدقيقًا أمنيًا كاملًا.",
        "Las comprobaciones finalizaron. Es un diagnóstico limitado, no una auditoría de seguridad completa.",
      ],
    "Could not complete the system health check.": [
      "انجام بررسی سلامت سامانه ممکن نشد.",
      "تعذر إكمال فحص سلامة النظام.",
      "No se pudo completar la comprobación del sistema.",
    ],
    "No activity has been recorded yet.": [
      "هنوز فعالیتی ثبت نشده است.",
      "لم يتم تسجيل أي نشاط بعد.",
      "Aún no se ha registrado actividad.",
    ],
    "Run checks": [
      "اجرای بررسی\u200cها",
      "تشغيل الفحوصات",
      "Ejecutar comprobaciones",
    ],
    "Admin Guide | LEGACY": [
      "راهنمای مدیر | LEGACY",
      "دليل المسؤول | LEGACY",
      "Guía del administrador | LEGACY",
    ],
    "System Health | LEGACY": [
      "سلامت سامانه | LEGACY",
      "سلامة النظام | LEGACY",
      "Estado del sistema | LEGACY",
    ],
    "Administrator Overview": [
      "نمای کلی مدیر سامانه",
      "نظرة عامة للمسؤول",
      "Resumen del administrador",
    ],
    "Administrator role granted to {{email}} using the local promotion script.":
      [
        "نقش مدیر سامانه با استفاده از اسکریپت محلی به {{email}} اعطا شد.",
        "تم منح دور مسؤول النظام إلى {{email}} باستخدام البرنامج النصي المحلي للترقية.",
        "Se concedió el rol de administrador a {{email}} mediante el script local de promoción.",
      ],
    "Updated beneficiary {{beneficiary}} allocation on asset {{asset}} to {{share}}%.":
      [
        "سهم وارث {{beneficiary}} در دارایی {{asset}} به {{share}}٪ تغییر یافت.",
        "تم تحديث حصة المستفيد {{beneficiary}} في الأصل {{asset}} إلى {{share}}٪.",
        "Se actualizó la participación del beneficiario {{beneficiary}} en el activo {{asset}} al {{share}} %.",
      ],
    "Original administrator role restored after schema migration.": [
      "نقش مدیر اصلی پس از مهاجرت ساختار پایگاه داده بازیابی شد.",
      "تمت استعادة دور المسؤول الأصلي بعد ترحيل بنية قاعدة البيانات.",
      "Se restauró el rol de administrador original tras la migración del esquema.",
    ],
    "Beneficiary activated their account.": [
      "وارث حساب خود را فعال کرد.",
      "فعّل المستفيد حسابه.",
      "El beneficiario activó su cuenta.",
    ],
    "Beneficiary share updated": [
      "سهم وارث به\u200cروزرسانی شد",
      "تم تحديث حصة المستفيد",
      "Participación del beneficiario actualizada",
    ],
    "Administrator role granted": [
      "نقش مدیر سامانه اعطا شد",
      "تم منح دور مسؤول النظام",
      "Rol de administrador concedido",
    ],
    "Administrator role restored": [
      "نقش مدیر سامانه بازیابی شد",
      "تمت استعادة دور مسؤول النظام",
      "Rol de administrador restaurado",
    ],
    "How to use LEGACY": [
      "LEGACY verwenden",
      "LEGACY gebruiken",
      "Utiliser LEGACY",
      "Jak korzystać z LEGACY",
      "Come usare LEGACY",
    ],
    Dashboard: [
      "Übersicht",
      "Dashboard",
      "Tableau de bord",
      "Pulpit",
      "Dashboard",
    ],
    "My Assets": [
      "Meine Vermögenswerte",
      "Mijn bezittingen",
      "Mes actifs",
      "Moje aktywa",
      "I miei beni",
    ],
    Beneficiaries: [
      "Begünstigte",
      "Begunstigden",
      "Bénéficiaires",
      "Beneficjenci",
      "Beneficiari",
    ],
    "Transfer Rules": [
      "Übertragungsregeln",
      "Overdrachtsregels",
      "Règles de transfert",
      "Zasady przekazania",
      "Regole di trasferimento",
    ],
    Requests: ["Anfragen", "Verzoeken", "Demandes", "Wnioski", "Richieste"],
    Documents: [
      "Dokumente",
      "Documenten",
      "Documents",
      "Dokumenty",
      "Documenti",
    ],
    "Audit Log": [
      "Prüfprotokoll",
      "Auditlogboek",
      "Journal d’audit",
      "Dziennik audytu",
      "Registro di controllo",
    ],
    "My Profile": [
      "Mein Profil",
      "Mijn profiel",
      "Mon profil",
      "Mój profil",
      "Il mio profilo",
    ],
    Language: ["Sprache", "Taal", "Langue", "Język", "Lingua"],
    Login: ["Anmelden", "Inloggen", "Connexion", "Logowanie", "Accedi"],
    Home: ["Startseite", "Home", "Accueil", "Strona główna", "Home"],
    "Activate Invitation": [
      "Einladung aktivieren",
      "Uitnodiging activeren",
      "Activer l’invitation",
      "Aktywuj zaproszenie",
      "Attiva invito",
    ],
    "Sign Out": ["Abmelden", "Uitloggen", "Déconnexion", "Wyloguj", "Esci"],
    "Owner workspace": [
      "Eigentümerbereich",
      "Werkruimte van eigenaar",
      "Espace du propriétaire",
      "Obszar właściciela",
      "Area del proprietario",
    ],
    "Beneficiary workspace": [
      "Begünstigtenbereich",
      "Werkruimte van begunstigde",
      "Espace du bénéficiaire",
      "Obszar beneficjenta",
      "Area del beneficiario",
    ],
    "Legal review workspace": [
      "Bereich für Rechtsprüfung",
      "Werkruimte juridische beoordeling",
      "Espace de vérification juridique",
      "Obszar weryfikacji prawnej",
      "Area di revisione legale",
    ],
  };

  // ترجمه‌های تکمیلی رابط کاربری در این بخش قرار دارند؛ ترتیب زبان‌ها آلمانی، هلندی، فرانسوی، لهستانی و ایتالیایی است.
  // اینجا متن‌های پرکاربرد هم ترجمه می‌شوند تا منوها و فرم‌ها به انگلیسی باقی نمانند.
  // Third dictionary: English text -> [German, Dutch, French, Polish, Italian] (5 items).
  const localizedPhrases = {
    Invitation: [
      "Einladung",
      "Uitnodiging",
      "Invitation du bénéficiaire",
      "Zaproszenie",
      "Invito",
    ],
    "Awaiting activation": [
      "Wartet auf Aktivierung",
      "Wacht op activatie",
      "En attente d’activation",
      "Oczekuje na aktywację",
      "In attesa di attivazione",
    ],
    Activated: ["Aktiviert", "Geactiveerd", "Activé", "Aktywowano", "Attivato"],
    "Invitation expired": [
      "Einladung abgelaufen",
      "Uitnodiging verlopen",
      "Invitation expirée",
      "Zaproszenie wygasło",
      "Invito scaduto",
    ],
    "Reissue token": [
      "Token erneut ausstellen",
      "Token opnieuw uitgeven",
      "Réémettre le jeton",
      "Wystaw token ponownie",
      "Rigenera token",
    ],
    "Choose a supported document type.": [
      "Wählen Sie einen unterstützten Dokumenttyp.",
      "Kies een ondersteund documenttype.",
      "Choisissez un type de document pris en charge.",
      "Wybierz obsługiwany typ dokumentu.",
      "Scegli un tipo di documento supportato.",
    ],
    "Invalid beneficiary ID.": [
      "Ungültige Begünstigten-ID.",
      "Ongeldig begunstigde-ID.",
      "Identifiant de bénéficiaire invalide.",
      "Nieprawidłowy identyfikator beneficjenta.",
      "ID beneficiario non valido.",
    ],
    "Pending beneficiary invitation not found.": [
      "Ausstehende Einladung für Begünstigten nicht gefunden.",
      "Openstaande uitnodiging voor begunstigde niet gevonden.",
      "Invitation en attente du bénéficiaire introuvable.",
      "Nie znaleziono oczekującego zaproszenia beneficjenta.",
      "Invito in sospeso del beneficiario non trovato.",
    ],
    "A new activation token has been created. Share it securely with the beneficiary.":
      [
        "Ein neuer Aktivierungstoken wurde erstellt. Teilen Sie ihn sicher mit dem Begünstigten.",
        "Er is een nieuwe activeringstoken gemaakt. Deel deze veilig met de begunstigde.",
        "Un nouveau jeton d’activation a été créé. Partagez-le en toute sécurité avec le bénéficiaire.",
        "Utworzono nowy token aktywacyjny. Przekaż go beneficjentowi w bezpieczny sposób.",
        "È stato creato un nuovo token di attivazione. Condividilo in modo sicuro con il beneficiario.",
      ],
    "This asset requires lawyer verification, but no lawyer is assigned. Ask the owner to assign a lawyer before submitting a request.":
      [
        "Für diesen Vermögenswert ist eine anwaltliche Prüfung erforderlich, aber es ist kein Anwalt zugewiesen. Bitten Sie den Eigentümer, vor dem Einreichen einer Anfrage einen Anwalt zuzuweisen.",
        "Voor dit bezit is verificatie door een advocaat vereist, maar er is geen advocaat toegewezen. Vraag de eigenaar een advocaat toe te wijzen voordat u een verzoek indient.",
        "Cet actif nécessite une vérification par un avocat, mais aucun avocat n’est affecté. Demandez au propriétaire d’en désigner un avant de soumettre une demande.",
        "Ten składnik majątku wymaga weryfikacji prawnika, ale nie przypisano żadnego prawnika. Poproś właściciela o przypisanie prawnika przed złożeniem wniosku.",
        "Questo bene richiede la verifica di un avvocato, ma non ne è stato assegnato uno. Chiedi al proprietario di assegnarne uno prima di inviare la richiesta.",
      ],
    "Administrator approval is required before this transfer can be executed.":
      [
        "Vor der Ausführung dieser Übertragung ist die Genehmigung eines Administrators erforderlich.",
        "Voor deze overdracht is goedkeuring van een beheerder vereist voordat deze kan worden uitgevoerd.",
        "L’approbation d’un administrateur est requise avant l’exécution de ce transfert.",
        "Przed wykonaniem tego transferu wymagana jest zgoda administratora.",
        "È necessaria l’approvazione di un amministratore prima di eseguire questo trasferimento.",
      ],
    "Your session is no longer valid. Please log in again.": [
      "Ihre Sitzung ist nicht mehr gültig. Bitte melden Sie sich erneut an.",
      "Uw sessie is niet meer geldig. Log opnieuw in.",
      "Votre session n’est plus valide. Veuillez vous reconnecter.",
      "Twoja sesja nie jest już ważna. Zaloguj się ponownie.",
      "La sessione non è più valida. Effettua nuovamente l’accesso.",
    ],
    "Password changed, but the current session could not be renewed. Please log in again.":
      [
        "Das Passwort wurde geändert, aber die aktuelle Sitzung konnte nicht erneuert werden. Bitte melden Sie sich erneut an.",
        "Het wachtwoord is gewijzigd, maar de huidige sessie kon niet worden vernieuwd. Log opnieuw in.",
        "Le mot de passe a été modifié, mais la session actuelle n’a pas pu être renouvelée. Veuillez vous reconnecter.",
        "Hasło zostało zmienione, ale nie można było odnowić bieżącej sesji. Zaloguj się ponownie.",
        "La password è stata modificata, ma non è stato possibile rinnovare la sessione corrente. Effettua nuovamente l’accesso.",
      ],
    "Password changed, but the current session could not be saved. Please log in again.":
      [
        "Das Passwort wurde geändert, aber die aktuelle Sitzung konnte nicht gespeichert werden. Bitte melden Sie sich erneut an.",
        "Het wachtwoord is gewijzigd, maar de huidige sessie kon niet worden opgeslagen. Log opnieuw in.",
        "Le mot de passe a été modifié, mais la session actuelle n’a pas pu être enregistrée. Veuillez vous reconnecter.",
        "Hasło zostało zmienione, ale nie można było zapisać bieżącej sesji. Zaloguj się ponownie.",
        "La password è stata modificata, ma non è stato possibile salvare la sessione corrente. Effettua nuovamente l’accesso.",
      ],
    "Asset not found or not assigned to your account.": [
      "Vermögenswert nicht gefunden oder Ihrem Konto nicht zugewiesen.",
      "Bezit niet gevonden of niet aan uw account toegewezen.",
      "Actif introuvable ou non attribué à votre compte.",
      "Nie znaleziono aktywa lub nie jest ono przypisane do Twojego konta.",
      "Bene non trovato o non assegnato al tuo account.",
    ],
    "You do not have permission to view this allocation.": [
      "Sie haben keine Berechtigung, diese Verteilung einzusehen.",
      "U hebt geen toestemming om deze verdeling te bekijken.",
      "Vous n’êtes pas autorisé à consulter cette répartition.",
      "Nie masz uprawnień do wyświetlenia tego podziału.",
      "Non hai l’autorizzazione per visualizzare questa distribuzione.",
    ],
    "Beneficiary distribution": [
      "Verteilung an Begünstigte",
      "Verdeling onder begunstigden",
      "Répartition des bénéficiaires",
      "Podział dla beneficjentów",
      "Distribuzione ai beneficiari",
    ],
    "Asset value": [
      "Vermögenswert",
      "Waarde van het bezit",
      "Valeur de l’actif",
      "Wartość aktywa",
      "Valore del bene",
    ],
    Beneficiary: [
      "Begünstigter",
      "Begunstigde",
      "Bénéficiaire",
      "Beneficjent",
      "Beneficiario",
    ],
    "Share percentage": [
      "Anteil in Prozent",
      "Aandeelpercentage",
      "Pourcentage de la part",
      "Procent udziału",
      "Percentuale della quota",
    ],
    "Estimated share value": [
      "Geschätzter Anteilswert",
      "Geschatte waarde van het aandeel",
      "Valeur estimée de la part",
      "Szacunkowa wartość udziału",
      "Valore stimato della quota",
    ],
    Transferred: [
      "Übertragen",
      "Overgedragen",
      "Transféré",
      "Przeniesiono",
      "Trasferito",
    ],
    "No beneficiaries are assigned to this asset.": [
      "Diesem Vermögenswert sind keine Begünstigten zugewiesen.",
      "Er zijn geen begunstigden aan dit bezit toegewezen.",
      "Aucun bénéficiaire n’est attribué à cet actif.",
      "Do tego aktywa nie przypisano beneficjentów.",
      "Nessun beneficiario è assegnato a questo bene.",
    ],
    "Could not load beneficiary distribution.": [
      "Die Verteilung an Begünstigte konnte nicht geladen werden.",
      "De verdeling onder begunstigden kon niet worden geladen.",
      "Impossible de charger la répartition des bénéficiaires.",
      "Nie udało się załadować podziału dla beneficjentów.",
      "Impossibile caricare la distribuzione ai beneficiari.",
    ],
    "Unnamed asset": [
      "Unbenannter Vermögenswert",
      "Naamloos bezit",
      "Actif sans nom",
      "Aktywo bez nazwy",
      "Bene senza nome",
    ],
    "Unnamed beneficiary": [
      "Unbenannter Begünstigter",
      "Naamloze begunstigde",
      "Bénéficiaire sans nom",
      "Beneficjent bez nazwy",
      "Beneficiario senza nome",
    ],
    "Your Assigned Assets": [
      "Ihre zugewiesenen Vermögenswerte",
      "Uw toegewezen bezittingen",
      "Vos actifs attribués",
      "Przypisane Ci aktywa",
      "I beni assegnati a te",
    ],
    "This share cannot be changed while the beneficiary has an active transfer request.":
      [
        "Dieser Anteil kann nicht geändert werden, solange der Begünstigte eine aktive Übertragungsanfrage hat.",
        "Dit aandeel kan niet worden gewijzigd zolang de begunstigde een actief overdrachtsverzoek heeft.",
        "Cette part ne peut pas être modifiée tant que le bénéficiaire a une demande de transfert active.",
        "Nie można zmienić tego udziału, gdy beneficjent ma aktywny wniosek o transfer.",
        "Questa quota non può essere modificata mentre il beneficiario ha una richiesta di trasferimento attiva.",
      ],
    "ADMIN ROLE GRANTED": [
      "Administratorrolle erteilt",
      "Beheerdersrol toegekend",
      "Rôle administrateur accordé",
      "Przyznano rolę administratora",
      "Ruolo amministratore assegnato",
    ],
    "ADMIN ROLE RESTORED": [
      "Administratorrolle wiederhergestellt",
      "Beheerdersrol hersteld",
      "Rôle administrateur rétabli",
      "Przywrócono rolę administratora",
      "Ruolo amministratore ripristinato",
    ],
    "BENEFICIARY SHARE UPDATED": [
      "Anteil des Begünstigten aktualisiert",
      "Aandeel begunstigde bijgewerkt",
      "Part du bénéficiaire mise à jour",
      "Zaktualizowano udział beneficjenta",
      "Quota beneficiario aggiornata",
    ],
    "BENEFICIARY CREATED": [
      "Begünstigter erstellt",
      "Begunstigde aangemaakt",
      "Bénéficiaire créé",
      "Utworzono beneficjenta",
      "Beneficiario creato",
    ],
    "ACCOUNT ACTIVATED": [
      "Konto aktiviert",
      "Account geactiveerd",
      "Compte activé",
      "Konto aktywowane",
      "Account attivato",
    ],
    "LAWYER INVITED": [
      "Anwalt eingeladen",
      "Advocaat uitgenodigd",
      "Avocat invité",
      "Zaproszono prawnika",
      "Avvocato invitato",
    ],
    "LAWYER ACCOUNT ACTIVATED": [
      "Anwaltskonto aktiviert",
      "Advocatenaccount geactiveerd",
      "Compte avocat activé",
      "Konto prawnika aktywowane",
      "Account avvocato attivato",
    ],
    "LAWYER ASSIGNED": [
      "Anwalt zugewiesen",
      "Advocaat toegewezen",
      "Avocat attribué",
      "Przypisano prawnika",
      "Avvocato assegnato",
    ],
    "LAWYER REMOVED": [
      "Anwalt entfernt",
      "Advocaat verwijderd",
      "Avocat supprimé",
      "Usunięto prawnika",
      "Avvocato rimosso",
    ],
    "REQUEST CREATED": [
      "Anfrage erstellt",
      "Verzoek aangemaakt",
      "Demande créée",
      "Utworzono wniosek",
      "Richiesta creata",
    ],
    "REQUEST REVIEWED": [
      "Anfrage geprüft",
      "Verzoek beoordeeld",
      "Demande examinée",
      "Wniosek sprawdzony",
      "Richiesta esaminata",
    ],
    "REQUEST LAWYER VERIFIED": [
      "Anfrage anwaltlich bestätigt",
      "Verzoek door advocaat geverifieerd",
      "Demande vérifiée par avocat",
      "Wniosek zweryfikowany przez prawnika",
      "Richiesta verificata dall’avvocato",
    ],
    "REQUEST ADMIN APPROVED": [
      "Anfrage administrativ genehmigt",
      "Verzoek door beheerder goedgekeurd",
      "Demande approuvée par administrateur",
      "Wniosek zatwierdzony przez administratora",
      "Richiesta approvata dall’amministratore",
    ],
    "OWNERSHIP TRANSFER EXECUTED": [
      "Eigentumsübertragung ausgeführt",
      "Eigendomsoverdracht uitgevoerd",
      "Transfert de propriété exécuté",
      "Wykonano przeniesienie własności",
      "Trasferimento di proprietà eseguito",
    ],
    "DOCUMENT UPLOADED": [
      "Dokument hochgeladen",
      "Document geüpload",
      "Document téléversé",
      "Przesłano dokument",
      "Documento caricato",
    ],
    "DOCUMENT ADDED": [
      "Dokument hinzugefügt",
      "Document toegevoegd",
      "Document ajouté",
      "Dodano dokument",
      "Documento aggiunto",
    ],
    "DOCUMENT REVIEWED": [
      "Dokument geprüft",
      "Document beoordeeld",
      "Document examiné",
      "Dokument sprawdzony",
      "Documento esaminato",
    ],
    "DOCUMENT DELETED": [
      "Dokumenteintrag gelöscht",
      "Documentrecord verwijderd",
      "Enregistrement de document supprimé",
      "Usunięto wpis dokumentu",
      "Record documento eliminato",
    ],
    "TRANSFER RULES UPDATED": [
      "Übertragungsregeln aktualisiert",
      "Overdrachtsregels bijgewerkt",
      "Règles de transfert mises à jour",
      "Zaktualizowano zasady przekazania",
      "Regole di trasferimento aggiornate",
    ],
    "BENEFICIARY APPROVED": [
      "Begünstigter hat zugestimmt",
      "Begunstigde heeft goedgekeurd",
      "Bénéficiaire a approuvé",
      "Beneficjent zatwierdził",
      "Beneficiario ha approvato",
    ],
    "BENEFICIARY REJECTED": [
      "Begünstigter hat abgelehnt",
      "Begunstigde heeft afgewezen",
      "Bénéficiaire a rejeté",
      "Beneficjent odrzucił",
      "Beneficiario ha rifiutato",
    ],
    "Administrator boundaries": [
      "Grenzen der Administratorrechte",
      "Grenzen van beheerdersrechten",
      "Limites des droits administrateur",
      "Granice uprawnień administratora",
      "Limiti dei diritti amministratore",
    ],
    "Loading system health…": [
      "Systemzustand wird geladen…",
      "Systeemstatus wordt geladen…",
      "Chargement de l’état du système…",
      "Ładowanie stanu systemu…",
      "Caricamento dello stato del sistema…",
    ],
    "No activity data available.": [
      "Keine Aktivitätsdaten verfügbar.",
      "Geen activiteitsgegevens beschikbaar.",
      "Aucune donnée d’activité disponible.",
      "Brak dostępnych danych o aktywności.",
      "Nessun dato sulle attività disponibile.",
    ],
    "Beneficiary assignment not found.": [
      "Begünstigtenzuweisung nicht gefunden.",
      "Toewijzing van begunstigde niet gevonden.",
      "Attribution du bénéficiaire introuvable.",
      "Nie znaleziono przypisania beneficjenta.",
      "Assegnazione del beneficiario non trovata.",
    ],
    "The allocation cannot be reduced below the share already transferred.": [
      "Der Anteil kann nicht unter den bereits übertragenen Anteil reduziert werden.",
      "Het aandeel kan niet worden verlaagd tot onder het reeds overgedragen deel.",
      "La part ne peut pas être réduite en dessous de la part déjà transférée.",
      "Udziału nie można zmniejszyć poniżej wartości już przekazanej.",
      "La quota non può essere ridotta al di sotto della parte già trasferita.",
    ],
    "Beneficiary share updated successfully.": [
      "Anteil des Begünstigten erfolgreich aktualisiert.",
      "Aandeel van begunstigde bijgewerkt.",
      "Part du bénéficiaire mise à jour avec succès.",
      "Udział beneficjenta został zaktualizowany.",
      "Quota del beneficiario aggiornata correttamente.",
    ],
    "Could not update beneficiary share.": [
      "Anteil des Begünstigten konnte nicht aktualisiert werden.",
      "Het aandeel van de begunstigde kon niet worden bijgewerkt.",
      "Impossible de mettre à jour la part du bénéficiaire.",
      "Nie udało się zaktualizować udziału beneficjenta.",
      "Impossibile aggiornare la quota del beneficiario.",
    ],
    "Admin Guide": [
      "Admin-Handbuch",
      "Beheerdersgids",
      "Guide administrateur",
      "Podręcznik administratora",
      "Guida amministratore",
    ],
    "System Health": [
      "Systemzustand",
      "Systeemstatus",
      "État du système",
      "Stan systemu",
      "Stato del sistema",
    ],
    "ADMINISTRATOR HANDBOOK": [
      "HANDBUCH FÜR ADMINISTRATOREN",
      "HANDLEIDING VOOR BEHEERDERS",
      "GUIDE DE L’ADMINISTRATEUR",
      "PODRĘCZNIK ADMINISTRATORA",
      "MANUALE DELL’AMMINISTRATORE",
    ],
    "How to monitor the platform safely and understand each administrator workspace.":
      [
        "So überwachen Sie die Plattform sicher und verstehen die einzelnen Verwaltungsbereiche.",
        "Zo bewaakt u het platform veilig en begrijpt u de verschillende beheerdersruimten.",
        "Comment surveiller la plateforme en toute sécurité et comprendre chaque espace administrateur.",
        "Jak bezpiecznie monitorować platformę i rozumieć poszczególne obszary administratora.",
        "Come monitorare la piattaforma in modo sicuro e comprendere ogni area amministrativa.",
      ],
    "This guide is for administrator accounts only.": [
      "Dieses Handbuch ist nur für Administratorkonten bestimmt.",
      "Deze handleiding is alleen bedoeld voor beheerdersaccounts.",
      "Ce guide est réservé aux comptes administrateur.",
      "Ten przewodnik jest przeznaczony wyłącznie dla kont administratora.",
      "Questa guida è riservata agli account amministratore.",
    ],
    "System Overview": [
      "Systemübersicht",
      "Systeemoverzicht",
      "Vue d’ensemble du système",
      "Przegląd systemu",
      "Panoramica del sistema",
    ],
    "Review platform-wide counts for users, owners, beneficiaries, lawyers, registered assets, requests awaiting action, and completed transfers. The tables show read-only operational records; they do not grant access to change an owner's estate.":
      [
        "Prüfen Sie die plattformweiten Zahlen zu Benutzern, Eigentümern, Begünstigten, Anwälten, registrierten Vermögenswerten, offenen Anfragen und abgeschlossenen Übertragungen. Die Tabellen sind schreibgeschützt und erlauben keine Änderung des Nachlasses eines Eigentümers.",
        "Bekijk de totalen voor gebruikers, eigenaren, begunstigden, advocaten, geregistreerde bezittingen, openstaande verzoeken en voltooide overdrachten. De tabellen zijn alleen-lezen en geven geen toegang om de nalatenschap van een eigenaar te wijzigen.",
        "Consultez les totaux des utilisateurs, propriétaires, bénéficiaires, avocats, actifs enregistrés, demandes en attente et transferts terminés. Les tableaux sont en lecture seule et ne permettent pas de modifier la succession d’un propriétaire.",
        "Sprawdź łączne liczby użytkowników, właścicieli, beneficjentów, prawników, zarejestrowanych aktywów, oczekujących wniosków i zakończonych transferów. Tabele są tylko do odczytu i nie pozwalają zmieniać majątku właściciela.",
        "Controlla i totali di utenti, proprietari, beneficiari, avvocati, beni registrati, richieste in attesa e trasferimenti completati. Le tabelle sono di sola lettura e non consentono di modificare il patrimonio di un proprietario.",
      ],
    "Run the read-only database integrity and foreign-key checks. A healthy result means SQLite reports an intact database and no foreign-key violations were found. This check is not a security audit, backup, or disaster-recovery test.":
      [
        "Führen Sie die schreibgeschützten Prüfungen der Datenbankintegrität und Fremdschlüssel aus. Ein fehlerfreies Ergebnis bedeutet, dass SQLite eine intakte Datenbank und keine Fremdschlüsselverletzungen meldet. Dies ist weder ein Sicherheitsaudit noch ein Backup- oder Wiederherstellungstest.",
        "Voer de alleen-lezen controles voor database-integriteit en externe sleutels uit. Een gezonde uitkomst betekent dat SQLite een intacte database meldt en geen schendingen van externe sleutels vindt. Dit is geen beveiligingsaudit, back-up of hersteltest.",
        "Lancez les contrôles en lecture seule de l’intégrité de la base et des clés étrangères. Un résultat sain signifie que SQLite signale une base intacte et aucune violation de clé étrangère. Ce contrôle ne remplace ni un audit de sécurité, ni une sauvegarde, ni un test de reprise.",
        "Uruchom kontrole integralności bazy danych i kluczy obcych w trybie tylko do odczytu. Prawidłowy wynik oznacza, że SQLite zgłasza spójną bazę i brak naruszeń kluczy obcych. Nie jest to audyt bezpieczeństwa, kopia zapasowa ani test odzyskiwania.",
        "Esegui i controlli di sola lettura sull’integrità del database e sulle chiavi esterne. Un risultato corretto indica che SQLite rileva un database integro e nessuna violazione delle chiavi esterne. Non è un audit di sicurezza, un backup o un test di ripristino.",
      ],
    "Use the audit log to review who performed recorded actions, what action was recorded, the details, and when it happened. Preserve the original event context when investigating an issue. Email addresses, record IDs, certificate numbers, and hashes remain identifiers.":
      [
        "Verwenden Sie das Auditprotokoll, um festzustellen, wer welche Aktion mit welchen Details und zu welchem Zeitpunkt ausgeführt hat. Bewahren Sie bei Untersuchungen den ursprünglichen Ereigniskontext. E-Mail-Adressen, Datensatz-IDs, Zertifikatsnummern und Hashes bleiben Kennungen.",
        "Gebruik het auditlogboek om te controleren wie welke actie met welke details en wanneer heeft uitgevoerd. Bewaar bij onderzoek de oorspronkelijke gebeurteniscontext. E-mailadressen, record-ID’s, certificaatnummers en hashes blijven identificaties.",
        "Utilisez le journal d’audit pour vérifier qui a effectué quelle action, avec quels détails et à quel moment. Conservez le contexte d’origine lors d’une enquête. Les adresses e-mail, identifiants, numéros de certificat et empreintes restent des identifiants.",
        "Użyj dziennika audytu, aby sprawdzić, kto wykonał daną czynność, jakie były jej szczegóły i kiedy nastąpiła. Zachowaj pierwotny kontekst zdarzenia podczas analizy problemu. Adresy e-mail, identyfikatory rekordów, numery certyfikatów i skróty pozostają identyfikatorami.",
        "Usa il registro di controllo per verificare chi ha eseguito un’azione, quali dettagli sono stati registrati e quando è avvenuta. Conserva il contesto originale durante un’indagine. Indirizzi e-mail, ID dei record, numeri dei certificati e hash restano identificativi.",
      ],
    "Review your administrator account details and update the profile fields provided by the application. Keep your sign-in credentials private and sign out on shared devices.":
      [
        "Prüfen Sie Ihre Administratorkontodaten und aktualisieren Sie die verfügbaren Profilfelder. Halten Sie Ihre Zugangsdaten geheim und melden Sie sich auf gemeinsam genutzten Geräten ab.",
        "Controleer uw beheerdersaccount en werk de beschikbare profielvelden bij. Houd uw aanmeldgegevens privé en meld u af op gedeelde apparaten.",
        "Vérifiez les informations de votre compte administrateur et mettez à jour les champs disponibles. Gardez vos identifiants confidentiels et déconnectez-vous des appareils partagés.",
        "Sprawdź dane konta administratora i zaktualizuj dostępne pola profilu. Chroń dane logowania i wyloguj się na urządzeniach współdzielonych.",
        "Controlla i dati del tuo account amministratore e aggiorna i campi disponibili. Mantieni private le credenziali ed esci dai dispositivi condivisi.",
      ],
    "Administrator access is separate from Owner, Beneficiary, and Lawyer access. In this prototype, administrators monitor system records; they do not create assets, change beneficiary shares, approve on behalf of beneficiaries, or execute ownership transfers unless a specific workflow explicitly requests administrator approval.":
      [
        "Der Administratorzugriff ist von den Rollen Eigentümer, Begünstigter und Anwalt getrennt. In diesem Prototyp überwachen Administratoren Systemdaten; sie erstellen keine Vermögenswerte, ändern keine Anteile, stimmen nicht stellvertretend für Begünstigte zu und führen keine Eigentumsübertragungen aus, sofern ein Ablauf nicht ausdrücklich eine Administratorfreigabe verlangt.",
        "Beheerderstoegang staat los van toegang voor eigenaar, begunstigde en advocaat. In dit prototype controleren beheerders systeemgegevens; ze maken geen bezittingen aan, wijzigen geen aandelen, keuren niet namens begunstigden goed en voeren geen eigendomsoverdrachten uit, tenzij een workflow uitdrukkelijk goedkeuring van een beheerder vereist.",
        "L’accès administrateur est distinct de celui du propriétaire, du bénéficiaire et de l’avocat. Dans ce prototype, les administrateurs surveillent les données du système ; ils ne créent pas d’actifs, ne modifient pas les parts, ne valident pas à la place des bénéficiaires et n’exécutent pas de transferts, sauf demande explicite d’approbation administrative dans un processus.",
        "Dostęp administratora jest oddzielony od dostępu właściciela, beneficjenta i prawnika. W tym prototypie administratorzy monitorują dane systemowe; nie tworzą aktywów, nie zmieniają udziałów, nie zatwierdzają w imieniu beneficjentów ani nie wykonują transferów, chyba że dany proces wyraźnie wymaga zgody administratora.",
        "L’accesso amministratore è separato da quello di proprietario, beneficiario e avvocato. In questo prototipo gli amministratori monitorano i dati di sistema; non creano beni, non modificano quote, non approvano per conto dei beneficiari e non eseguono trasferimenti, salvo richiesta esplicita di approvazione amministrativa in uno specifico flusso.",
      ],
    "READ-ONLY DIAGNOSTICS": [
      "SCHREIBGESCHÜTZTE DIAGNOSE",
      "ALLEEN-LEZEN DIAGNOSTIEK",
      "DIAGNOSTIC EN LECTURE SEULE",
      "DIAGNOSTYKA TYLKO DO ODCZYTU",
      "DIAGNOSTICA DI SOLA LETTURA",
    ],
    "Basic application and database checks. These checks do not replace backups or a full security review.":
      [
        "Grundlegende Prüfungen der Anwendung und Datenbank. Diese Prüfungen ersetzen weder Backups noch eine vollständige Sicherheitsüberprüfung.",
        "Basiscontroles van de toepassing en database. Deze controles vervangen geen back-ups of volledige beveiligingsbeoordeling.",
        "Contrôles de base de l’application et de la base de données. Ils ne remplacent ni les sauvegardes ni un examen complet de sécurité.",
        "Podstawowe kontrole aplikacji i bazy danych. Nie zastępują kopii zapasowych ani pełnego przeglądu bezpieczeństwa.",
        "Controlli di base dell’applicazione e del database. Non sostituiscono i backup né una revisione completa della sicurezza.",
      ],
    "Overall status": [
      "Gesamtstatus",
      "Algemene status",
      "État général",
      "Stan ogólny",
      "Stato generale",
    ],
    "Database integrity": [
      "Datenbankintegrität",
      "Database-integriteit",
      "Intégrité de la base de données",
      "Integralność bazy danych",
      "Integrità del database",
    ],
    "Foreign-key violations": [
      "Fremdschlüsselverletzungen",
      "Schendingen van externe sleutels",
      "Violations de clé étrangère",
      "Naruszenia kluczy obcych",
      "Violazioni delle chiavi esterne",
    ],
    "Invitation services": [
      "Einladungsdienste",
      "Uitnodigingsdiensten",
      "Services d’invitation",
      "Usługi zaproszeń",
      "Servizi di invito",
    ],
    "Latest recorded activity": [
      "Letzte protokollierte Aktivität",
      "Laatst vastgelegde activiteit",
      "Dernière activité enregistrée",
      "Ostatnia zarejestrowana aktywność",
      "Ultima attività registrata",
    ],
    "What these checks mean": [
      "Bedeutung dieser Prüfungen",
      "Wat deze controles betekenen",
      "Signification de ces contrôles",
      "Znaczenie tych kontroli",
      "Significato di questi controlli",
    ],
    "Database integrity checks whether SQLite can read the database consistently. Foreign-key checks report references that do not point to valid related records. Invitation checks confirm the invitation tables exist; they do not test email delivery or token activation.":
      [
        "Die Integritätsprüfung kontrolliert, ob SQLite die Datenbank konsistent lesen kann. Die Fremdschlüsselprüfung meldet Verweise ohne gültige zugehörige Datensätze. Die Einladungsprüfung bestätigt nur das Vorhandensein der Tabellen; sie testet weder E-Mail-Zustellung noch Tokenaktivierung.",
        "De integriteitscontrole controleert of SQLite de database consistent kan lezen. De controle van externe sleutels meldt verwijzingen zonder geldige gekoppelde records. De uitnodigingscontrole bevestigt alleen dat de tabellen bestaan; e-mailbezorging en tokenactivatie worden niet getest.",
        "Le contrôle d’intégrité vérifie que SQLite peut lire la base de données de manière cohérente. Le contrôle des clés étrangères signale les références sans enregistrement associé valide. Le contrôle des invitations confirme uniquement l’existence des tables ; il ne teste ni l’envoi d’e-mails ni l’activation des jetons.",
        "Kontrola integralności sprawdza, czy SQLite może spójnie odczytać bazę. Kontrola kluczy obcych zgłasza odwołania bez prawidłowych powiązanych rekordów. Kontrola zaproszeń potwierdza jedynie istnienie tabel; nie sprawdza dostarczania wiadomości ani aktywacji tokenów.",
        "Il controllo di integrità verifica che SQLite possa leggere il database in modo coerente. Il controllo delle chiavi esterne segnala riferimenti senza record correlati validi. Il controllo degli inviti conferma solo l’esistenza delle tabelle; non verifica la consegna delle e-mail o l’attivazione dei token.",
      ],
    Healthy: [
      "Funktionsfähig",
      "Gezond",
      "Opérationnel",
      "Sprawny",
      "Operativo",
    ],
    "Needs attention": [
      "Prüfung erforderlich",
      "Aandacht vereist",
      "À vérifier",
      "Wymaga uwagi",
      "Richiede attenzione",
    ],
    "Running read-only checks…": [
      "Schreibgeschützte Prüfungen werden ausgeführt…",
      "Alleen-lezen controles worden uitgevoerd…",
      "Exécution des contrôles en lecture seule…",
      "Trwa wykonywanie kontroli tylko do odczytu…",
      "Esecuzione dei controlli di sola lettura…",
    ],
    "System checks completed. This is a limited diagnostic, not a complete security audit.":
      [
        "Systemprüfungen abgeschlossen. Dies ist eine begrenzte Diagnose und kein vollständiges Sicherheitsaudit.",
        "Systeemcontroles voltooid. Dit is een beperkte diagnose, geen volledige beveiligingsaudit.",
        "Contrôles terminés. Il s’agit d’un diagnostic limité, pas d’un audit de sécurité complet.",
        "Kontrole systemu zakończone. To ograniczona diagnostyka, a nie pełny audyt bezpieczeństwa.",
        "Controlli di sistema completati. È una diagnosi limitata, non un audit di sicurezza completo.",
      ],
    "Could not complete the system health check.": [
      "Die Systemzustandsprüfung konnte nicht abgeschlossen werden.",
      "De systeemstatuscontrole kon niet worden voltooid.",
      "Impossible de terminer le contrôle de l’état du système.",
      "Nie udało się ukończyć kontroli stanu systemu.",
      "Impossibile completare il controllo dello stato del sistema.",
    ],
    "No activity has been recorded yet.": [
      "Es wurde noch keine Aktivität protokolliert.",
      "Er is nog geen activiteit vastgelegd.",
      "Aucune activité n’a encore été enregistrée.",
      "Nie zarejestrowano jeszcze żadnej aktywności.",
      "Non è stata ancora registrata alcuna attività.",
    ],
    "Run checks": [
      "Prüfungen ausführen",
      "Controles uitvoeren",
      "Lancer les contrôles",
      "Uruchom kontrole",
      "Esegui controlli",
    ],
    "Admin Guide | LEGACY": [
      "Admin-Handbuch | LEGACY",
      "Beheerdersgids | LEGACY",
      "Guide administrateur | LEGACY",
      "Podręcznik administratora | LEGACY",
      "Guida amministratore | LEGACY",
    ],
    "System Health | LEGACY": [
      "Systemzustand | LEGACY",
      "Systeemstatus | LEGACY",
      "État du système | LEGACY",
      "Stan systemu | LEGACY",
      "Stato del sistema | LEGACY",
    ],
    "Administrator Overview": [
      "Administratorübersicht",
      "Beheerdersoverzicht",
      "Vue administrateur",
      "Widok administratora",
      "Panoramica amministratore",
    ],
    "Administrator role granted to {{email}} using the local promotion script.":
      [
        "Administratorrolle für {{email}} mithilfe des lokalen Beförderungsskripts erteilt.",
        "Beheerdersrol toegekend aan {{email}} via het lokale promotiescript.",
        "Rôle administrateur accordé à {{email}} à l’aide du script local de promotion.",
        "Rola administratora przyznana użytkownikowi {{email}} za pomocą lokalnego skryptu promocji.",
        "Ruolo amministratore assegnato a {{email}} tramite lo script locale di promozione.",
      ],
    "Updated beneficiary {{beneficiary}} allocation on asset {{asset}} to {{share}}%.":
      [
        "Anteil von Begünstigtem {{beneficiary}} an Vermögenswert {{asset}} auf {{share}} % geändert.",
        "Aandeel van begunstigde {{beneficiary}} in bezit {{asset}} bijgewerkt naar {{share}}%.",
        "Part du bénéficiaire {{beneficiary}} sur l’actif {{asset}} mise à jour à {{share}} %.",
        "Udział beneficjenta {{beneficiary}} w aktywie {{asset}} zmieniono na {{share}}%.",
        "Quota del beneficiario {{beneficiary}} nell’attività {{asset}} aggiornata al {{share}}%.",
      ],
    "Original administrator role restored after schema migration.": [
      "Ursprüngliche Administratorrolle nach der Schemakonvertierung wiederhergestellt.",
      "Oorspronkelijke beheerdersrol hersteld na de schemamigratie.",
      "Rôle administrateur d’origine rétabli après la migration du schéma.",
      "Przywrócono pierwotną rolę administratora po migracji schematu.",
      "Ruolo amministratore originale ripristinato dopo la migrazione dello schema.",
    ],
    "Beneficiary activated their account.": [
      "Begünstigter hat sein Konto aktiviert.",
      "Begunstigde heeft het account geactiveerd.",
      "Le bénéficiaire a activé son compte.",
      "Beneficjent aktywował swoje konto.",
      "Il beneficiario ha attivato il proprio account.",
    ],
    "Beneficiary share updated": [
      "Anteil des Begünstigten aktualisiert",
      "Aandeel begunstigde bijgewerkt",
      "Part du bénéficiaire mise à jour",
      "Udział beneficjenta zaktualizowany",
      "Quota del beneficiario aggiornata",
    ],
    "Administrator role granted": [
      "Administratorrolle erteilt",
      "Beheerdersrol toegekend",
      "Rôle administrateur accordé",
      "Przyznano rolę administratora",
      "Ruolo amministratore assegnato",
    ],
    "Administrator role restored": [
      "Administratorrolle wiederhergestellt",
      "Beheerdersrol hersteld",
      "Rôle administrateur rétabli",
      "Przywrócono rolę administratora",
      "Ruolo amministratore ripristinato",
    ],
    "How to use LEGACY": [
      "LEGACY verwenden",
      "LEGACY gebruiken",
      "Utiliser LEGACY",
      "Jak korzystać z LEGACY",
      "Come usare LEGACY",
    ],
    "Owner workspace": [
      "Eigentümerbereich",
      "Werkruimte van eigenaar",
      "Espace du propriétaire",
      "Obszar właściciela",
      "Area del proprietario",
    ],
    "Beneficiary workspace": [
      "Begünstigtenbereich",
      "Werkruimte van begunstigde",
      "Espace du bénéficiaire",
      "Obszar beneficjenta",
      "Area del beneficiario",
    ],
    "Legal review workspace": [
      "Bereich für Rechtsprüfung",
      "Werkruimte juridische beoordeling",
      "Espace de vérification juridique",
      "Obszar weryfikacji prawnej",
      "Area di revisione legale",
    ],
    Dashboard: [
      "Übersicht",
      "Dashboard",
      "Tableau de bord",
      "Pulpit",
      "Dashboard",
    ],
    "My Assets": [
      "Meine Vermögenswerte",
      "Mijn bezittingen",
      "Mes actifs",
      "Moje aktywa",
      "I miei beni",
    ],
    "Assigned Assets": [
      "Zugewiesene Vermögenswerte",
      "Toegewezen bezittingen",
      "Actifs attribués",
      "Przypisane aktywa",
      "Beni assegnati",
    ],
    Beneficiaries: [
      "Begünstigte",
      "Begunstigden",
      "Bénéficiaires",
      "Beneficjenci",
      "Beneficiari",
    ],
    "Other Beneficiaries": [
      "Weitere Begünstigte",
      "Andere begunstigden",
      "Autres bénéficiaires",
      "Pozostali beneficjenci",
      "Altri beneficiari",
    ],
    "Transfer Rules": [
      "Übertragungsregeln",
      "Overdrachtsregels",
      "Règles de transfert",
      "Zasady przekazania",
      "Regole di trasferimento",
    ],
    Requests: ["Anfragen", "Verzoeken", "Demandes", "Wnioski", "Richieste"],
    Documents: [
      "Dokumente",
      "Documenten",
      "Documents",
      "Dokumenty",
      "Documenti",
    ],
    "Audit Log": [
      "Prüfprotokoll",
      "Auditlogboek",
      "Journal d’audit",
      "Dziennik audytu",
      "Registro di controllo",
    ],
    "My Profile": [
      "Mein Profil",
      "Mijn profiel",
      "Mon profil",
      "Mój profil",
      "Il mio profilo",
    ],
    Login: ["Anmelden", "Inloggen", "Connexion", "Logowanie", "Accedi"],
    Home: ["Startseite", "Home", "Accueil", "Strona główna", "Home"],
    "Activate Invitation": [
      "Einladung aktivieren",
      "Uitnodiging activeren",
      "Activer l’invitation",
      "Aktywuj zaproszenie",
      "Attiva invito",
    ],
    "Activate Account": [
      "Konto aktivieren",
      "Account activeren",
      "Activer le compte",
      "Aktywuj konto",
      "Attiva account",
    ],
    "Sign Out": ["Abmelden", "Uitloggen", "Déconnexion", "Wyloguj", "Esci"],
    Language: ["Sprache", "Taal", "Langue", "Język", "Lingua"],
    "About Us": ["Über uns", "Over ons", "À propos", "O nas", "Chi siamo"],
    Features: [
      "Funktionen",
      "Functies",
      "Fonctionnalités",
      "Funkcje",
      "Funzionalità",
    ],
    "System Overview": [
      "Systemübersicht",
      "Systeemoverzicht",
      "Vue d’ensemble du système",
      "Przegląd systemu",
      "Panoramica del sistema",
    ],
    Accounts: ["Konten", "Accounts", "Comptes", "Konta", "Account"],
    "System Audit Log": [
      "Systemprüfprotokoll",
      "Systeemauditlogboek",
      "Journal d’audit système",
      "Dziennik audytu systemu",
      "Registro di controllo del sistema",
    ],
    "Protecting what matters.": [
      "Schützen, was wichtig ist.",
      "Beschermen wat belangrijk is.",
      "Protéger ce qui compte.",
      "Chroń to, co ważne.",
      "Proteggiamo ciò che conta.",
    ],
    "PRIVATE DIGITAL INHERITANCE": [
      "PRIVATE DIGITALE NACHLASSPLANUNG",
      "PRIVÉ-ERFENISBEHEER",
      "SUCCESSION NUMÉRIQUE PRIVÉE",
      "PRYWATNE DZIEDZICTWO CYFROWE",
      "GESTIONE PRIVATA DELL’EREDITÀ DIGITALE",
    ],
    "Protect your legacy.": [
      "Sichern Sie Ihr Vermächtnis.",
      "Bescherm uw nalatenschap.",
      "Protégez votre héritage.",
      "Chroń swoje dziedzictwo.",
      "Proteggi la tua eredità.",
    ],
    "Give tomorrow clarity.": [
      "Schaffen Sie Klarheit für morgen.",
      "Geef morgen duidelijkheid.",
      "Donnez de la clarté à demain.",
      "Zapewnij jasność jutru.",
      "Dai chiarezza al domani.",
    ],
    "Controlled access": [
      "Kontrollierter Zugriff",
      "Gecontroleerde toegang",
      "Accès contrôlé",
      "Kontrolowany dostęp",
      "Accesso controllato",
    ],
    "Permissions by role": [
      "Berechtigungen nach Rolle",
      "Machtigingen per rol",
      "Autorisations par rôle",
      "Uprawnienia według roli",
      "Autorizzazioni per ruolo",
    ],
    "Clear instructions": [
      "Klare Anweisungen",
      "Duidelijke instructies",
      "Instructions claires",
      "Jasne instrukcje",
      "Istruzioni chiare",
    ],
    "Structured transfer rules": [
      "Strukturierte Übertragungsregeln",
      "Gestructureerde overdrachtsregels",
      "Règles de transfert structurées",
      "Uporządkowane zasady przekazania",
      "Regole di trasferimento strutturate",
    ],
    Accountability: [
      "Nachvollziehbarkeit",
      "Verantwoording",
      "Responsabilité",
      "Rozliczalność",
      "Responsabilità",
    ],
    "Private workspace": [
      "Privater Arbeitsbereich",
      "Privéwerkruimte",
      "Espace de travail privé",
      "Prywatny obszar roboczy",
      "Area di lavoro privata",
    ],
    "Your records in one place": [
      "Alle Ihre Unterlagen an einem Ort",
      "Al uw gegevens op één plek",
      "Vos dossiers au même endroit",
      "Twoje dokumenty w jednym miejscu",
      "I tuoi documenti in un unico posto",
    ],
    "Get Started": [
      "Loslegen",
      "Aan de slag",
      "Commencer",
      "Rozpocznij",
      "Inizia",
    ],
    "Already invited?": [
      "Bereits eingeladen?",
      "Al uitgenodigd?",
      "Déjà invité ?",
      "Masz już zaproszenie?",
      "Hai già ricevuto un invito?",
    ],
    "What We Offer": [
      "Unser Angebot",
      "Wat wij bieden",
      "Ce que nous proposons",
      "Co oferujemy",
      "Cosa offriamo",
    ],
    "Asset Management": [
      "Vermögensverwaltung",
      "Beheer van bezittingen",
      "Gestion des actifs",
      "Zarządzanie aktywami",
      "Gestione dei beni",
    ],
    "Beneficiary Management": [
      "Verwaltung der Begünstigten",
      "Beheer van begunstigden",
      "Gestion des bénéficiaires",
      "Zarządzanie beneficjentami",
      "Gestione dei beneficiari",
    ],
    "Secure Requests": [
      "Sichere Anfragen",
      "Veilige verzoeken",
      "Demandes sécurisées",
      "Bezpieczne wnioski",
      "Richieste sicure",
    ],
    "Welcome to LEGACY": [
      "Willkommen bei LEGACY",
      "Welkom bij LEGACY",
      "Bienvenue sur LEGACY",
      "Witamy w LEGACY",
      "Benvenuto in LEGACY",
    ],
    "Manage what matters. Protect what comes next.": [
      "Verwalten Sie, was wichtig ist. Schützen Sie, was kommt.",
      "Beheer wat belangrijk is. Bescherm wat volgt.",
      "Gérez ce qui compte. Protégez l’avenir.",
      "Zarządzaj tym, co ważne. Chroń przyszłość.",
      "Gestisci ciò che conta. Proteggi ciò che verrà.",
    ],
    Register: [
      "Registrieren",
      "Registreren",
      "S’inscrire",
      "Zarejestruj się",
      "Registrati",
    ],
    "Email Address": [
      "E-Mail-Adresse",
      "E-mailadres",
      "Adresse e-mail",
      "Adres e-mail",
      "Indirizzo e-mail",
    ],
    Password: ["Passwort", "Wachtwoord", "Mot de passe", "Hasło", "Password"],
    "Full Name": [
      "Vollständiger Name",
      "Volledige naam",
      "Nom complet",
      "Imię i nazwisko",
      "Nome completo",
    ],
    "Create Account": [
      "Konto erstellen",
      "Account aanmaken",
      "Créer un compte",
      "Utwórz konto",
      "Crea account",
    ],
    "Login to Your Account": [
      "Bei Ihrem Konto anmelden",
      "Inloggen op uw account",
      "Connectez-vous à votre compte",
      "Zaloguj się na konto",
      "Accedi al tuo account",
    ],
    "Enter your email": [
      "E-Mail-Adresse eingeben",
      "Voer uw e-mailadres in",
      "Saisissez votre adresse e-mail",
      "Wpisz adres e-mail",
      "Inserisci la tua email",
    ],
    "Enter your password": [
      "Passwort eingeben",
      "Voer uw wachtwoord in",
      "Saisissez votre mot de passe",
      "Wpisz hasło",
      "Inserisci la password",
    ],
    "Enter your full name": [
      "Vollständigen Namen eingeben",
      "Voer uw volledige naam in",
      "Saisissez votre nom complet",
      "Wpisz imię i nazwisko",
      "Inserisci il nome completo",
    ],
    "Create Password": [
      "Passwort erstellen",
      "Wachtwoord aanmaken",
      "Créer un mot de passe",
      "Utwórz hasło",
      "Crea password",
    ],
    "Confirm Password": [
      "Passwort bestätigen",
      "Bevestig wachtwoord",
      "Confirmer le mot de passe",
      "Potwierdź hasło",
      "Conferma password",
    ],
    "Confirm New Password": [
      "Neues Passwort bestätigen",
      "Bevestig nieuw wachtwoord",
      "Confirmer le nouveau mot de passe",
      "Potwierdź nowe hasło",
      "Conferma la nuova password",
    ],
    OVERVIEW: ["ÜBERSICHT", "OVERZICHT", "APERÇU", "PRZEGLĄD", "PANORAMICA"],
    "Welcome back,": [
      "Willkommen zurück,",
      "Welkom terug,",
      "Bon retour,",
      "Witaj ponownie,",
      "Bentornato,",
    ],
    "ACCOUNT ROLE": [
      "KONTOrolle",
      "ACCOUNTROL",
      "RÔLE DU COMPTE",
      "ROLA KONTA",
      "RUOLO ACCOUNT",
    ],
    "Total Assets": [
      "Vermögenswerte insgesamt",
      "Totaal bezittingen",
      "Total des actifs",
      "Łączna liczba aktywów",
      "Totale beni",
    ],
    "Assets in your account": [
      "Vermögenswerte in Ihrem Konto",
      "Bezittingen in uw account",
      "Actifs dans votre compte",
      "Aktywa na Twoim koncie",
      "Beni nel tuo account",
    ],
    "People assigned to assets": [
      "Personen, die Vermögenswerten zugeordnet sind",
      "Personen toegewezen aan bezittingen",
      "Personnes affectées aux actifs",
      "Osoby przypisane do aktywów",
      "Persone assegnate ai beni",
    ],
    "Transfer requests": [
      "Übertragungsanfragen",
      "Overdrachtsverzoeken",
      "Demandes de transfert",
      "Wnioski o przekazanie",
      "Richieste di trasferimento",
    ],
    "GET STARTED": [
      "ERSTE SCHRITTE",
      "AAN DE SLAG",
      "POUR COMMENCER",
      "PIERWSZE KROKI",
      "PER INIZIARE",
    ],
    "Your Workspace": [
      "Ihr Arbeitsbereich",
      "Uw werkruimte",
      "Votre espace de travail",
      "Twój obszar roboczy",
      "La tua area di lavoro",
    ],
    "Explore Assets": [
      "Vermögenswerte ansehen",
      "Bekijk bezittingen",
      "Explorer les actifs",
      "Przeglądaj aktywa",
      "Esplora i beni",
    ],
    SECURITY: [
      "SICHERHEIT",
      "BEVEILIGING",
      "SÉCURITÉ",
      "BEZPIECZEŃSTWO",
      "SICUREZZA",
    ],
    "Your account is active": [
      "Ihr Konto ist aktiv",
      "Uw account is actief",
      "Votre compte est actif",
      "Twoje konto jest aktywne",
      "Il tuo account è attivo",
    ],
    "SESSION ACTIVE": [
      "SITZUNG AKTIV",
      "SESSIE ACTIEF",
      "SESSION ACTIVE",
      "SESJA AKTYWNA",
      "SESSIONE ATTIVA",
    ],
    "ESTATE MANAGEMENT": [
      "NACHLASSVERWALTUNG",
      "NALATENSCHAPSBEHEER",
      "GESTION DU PATRIMOINE",
      "ZARZĄDZANIE MAJĄTKIEM",
      "GESTIONE DEL PATRIMONIO",
    ],
    "Manage Your Assets": [
      "Vermögenswerte verwalten",
      "Beheer uw bezittingen",
      "Gérer vos actifs",
      "Zarządzaj aktywami",
      "Gestisci i tuoi beni",
    ],
    "YOUR ESTATE": [
      "IHR NACHLASS",
      "UW NALATENSCHAP",
      "VOTRE PATRIMOINE",
      "TWÓJ MAJĄTEK",
      "IL TUO PATRIMONIO",
    ],
    "ASSET REGISTRATION": [
      "VERMÖGENSWERTE REGISTRIEREN",
      "BEZITTINGEN REGISTREREN",
      "ENREGISTREMENT DES ACTIFS",
      "REJESTRACJA AKTYWÓW",
      "REGISTRAZIONE DEI BENI",
    ],
    "Register a New Asset": [
      "Neuen Vermögenswert registrieren",
      "Nieuwe bezitting registreren",
      "Enregistrer un nouvel actif",
      "Zarejestruj nowy składnik aktywów",
      "Registra un nuovo bene",
    ],
    "Add an asset to your digital estate.": [
      "Fügen Sie Ihrem digitalen Nachlass einen Vermögenswert hinzu.",
      "Voeg een bezitting toe aan uw digitale nalatenschap.",
      "Ajoutez un actif à votre patrimoine numérique.",
      "Dodaj składnik aktywów do swojego majątku cyfrowego.",
      "Aggiungi un bene al tuo patrimonio digitale.",
    ],
    "Asset Name": [
      "Name des Vermögenswerts",
      "Naam van de bezitting",
      "Nom de l’actif",
      "Nazwa aktywa",
      "Nome del bene",
    ],
    "Asset Type": [
      "Art des Vermögenswerts",
      "Type bezitting",
      "Type d’actif",
      "Rodzaj aktywa",
      "Tipo di bene",
    ],
    "Select asset type": [
      "Art auswählen",
      "Selecteer type bezitting",
      "Sélectionnez le type d’actif",
      "Wybierz rodzaj aktywa",
      "Seleziona il tipo di bene",
    ],
    "Real Estate": [
      "Immobilie",
      "Onroerend goed",
      "Bien immobilier",
      "Nieruchomość",
      "Immobile",
    ],
    Vehicle: ["Fahrzeug", "Voertuig", "Véhicule", "Pojazd", "Veicolo"],
    Investment: [
      "Investition",
      "Belegging",
      "Investissement",
      "Inwestycja",
      "Investimento",
    ],
    Business: ["Unternehmen", "Bedrijf", "Entreprise", "Firma", "Attività"],
    "Personal Property": [
      "Persönlicher Besitz",
      "Persoonlijke bezittingen",
      "Biens personnels",
      "Majątek osobisty",
      "Beni personali",
    ],
    Other: ["Andere", "Overig", "Autre", "Inne", "Altro"],
    Description: [
      "Beschreibung",
      "Beschrijving",
      "Description",
      "Opis",
      "Descrizione",
    ],
    "Assign Beneficiaries": [
      "Begünstigte zuweisen",
      "Begunstigden toewijzen",
      "Attribuer des bénéficiaires",
      "Przypisz beneficjentów",
      "Assegna beneficiari",
    ],
    "Select Asset": [
      "Vermögenswert auswählen",
      "Selecteer bezitting",
      "Sélectionner un actif",
      "Wybierz aktywo",
      "Seleziona bene",
    ],
    "Choose an asset": [
      "Vermögenswert auswählen",
      "Kies een bezitting",
      "Choisir un actif",
      "Wybierz aktywo",
      "Scegli un bene",
    ],
    "Select Beneficiary": [
      "Begünstigten auswählen",
      "Selecteer begunstigde",
      "Sélectionner un bénéficiaire",
      "Wybierz beneficjenta",
      "Seleziona beneficiario",
    ],
    "Choose a beneficiary": [
      "Begünstigten auswählen",
      "Kies een begunstigde",
      "Choisir un bénéficiaire",
      "Wybierz beneficjenta",
      "Scegli un beneficiario",
    ],
    "Current Allocation": [
      "Aktuelle Zuteilung",
      "Huidige verdeling",
      "Répartition actuelle",
      "Obecny przydział",
      "Assegnazione attuale",
    ],
    "Registered Assets": [
      "Registrierte Vermögenswerte",
      "Geregistreerde bezittingen",
      "Actifs enregistrés",
      "Zarejestrowane aktywa",
      "Beni registrati",
    ],
    "Loading assets...": [
      "Vermögenswerte werden geladen...",
      "Bezittingen laden...",
      "Chargement des actifs...",
      "Ładowanie aktywów...",
      "Caricamento dei beni...",
    ],
    "No Assets Registered": [
      "Keine Vermögenswerte registriert",
      "Geen bezittingen geregistreerd",
      "Aucun actif enregistré",
      "Brak zarejestrowanych aktywów",
      "Nessun bene registrato",
    ],
    "ACCOUNT MANAGEMENT": [
      "KONTOVERWALTUNG",
      "ACCOUNTBEHEER",
      "GESTION DU COMPTE",
      "ZARZĄDZANIE KONTEM",
      "GESTIONE ACCOUNT",
    ],
    "Manage Beneficiaries": [
      "Begünstigte verwalten",
      "Beheer begunstigden",
      "Gérer les bénéficiaires",
      "Zarządzaj beneficjentami",
      "Gestisci beneficiari",
    ],
    "Add a Beneficiary": [
      "Begünstigten hinzufügen",
      "Begunstigde toevoegen",
      "Ajouter un bénéficiaire",
      "Dodaj beneficjenta",
      "Aggiungi beneficiario",
    ],
    "Registered Beneficiaries": [
      "Registrierte Begünstigte",
      "Geregistreerde begunstigden",
      "Bénéficiaires enregistrés",
      "Zarejestrowani beneficjenci",
      "Beneficiari registrati",
    ],
    "Loading beneficiaries...": [
      "Begünstigte werden geladen...",
      "Begunstigden laden...",
      "Chargement des bénéficiaires...",
      "Ładowanie beneficjentów...",
      "Caricamento beneficiari...",
    ],
    "No Beneficiaries Yet": [
      "Noch keine Begünstigten",
      "Nog geen begunstigden",
      "Aucun bénéficiaire pour le moment",
      "Nie ma jeszcze beneficjentów",
      "Nessun beneficiario",
    ],
    "Important Documents": [
      "Wichtige Dokumente",
      "Belangrijke documenten",
      "Documents importants",
      "Ważne dokumenty",
      "Documenti importanti",
    ],
    "Document title": [
      "Dokumenttitel",
      "Documenttitel",
      "Titre du document",
      "Tytuł dokumentu",
      "Titolo del documento",
    ],
    "Document type": [
      "Dokumenttyp",
      "Documenttype",
      "Type de document",
      "Typ dokumentu",
      "Tipo di documento",
    ],
    Property: [
      "Immobilie",
      "Eigendom",
      "Bien immobilier",
      "Nieruchomość",
      "Proprietà",
    ],
    Financial: [
      "Finanziell",
      "Financieel",
      "Financier",
      "Finansowy",
      "Finanziario",
    ],
    Legal: ["Rechtlich", "Juridisch", "Juridique", "Prawny", "Legale"],
    Identity: ["Identität", "Identiteit", "Identité", "Tożsamość", "Identità"],
    Insurance: [
      "Versicherung",
      "Verzekering",
      "Assurance",
      "Ubezpieczenie",
      "Assicurazione",
    ],
    "Activity History": [
      "Aktivitätsverlauf",
      "Activiteitengeschiedenis",
      "Historique des activités",
      "Historia aktywności",
      "Cronologia attività",
    ],
    MANAGEMENT: ["VERWALTUNG", "BEHEER", "GESTION", "ZARZĄDZANIE", "GESTIONE"],
    "TRANSFER WORKFLOW": [
      "ÜBERTRAGUNGSABLAUF",
      "OVERDRACHTSPROCES",
      "PROCESSUS DE TRANSFERT",
      "PROCES PRZEKAZANIA",
      "FLUSSO DI TRASFERIMENTO",
    ],
    "Manage Requests": [
      "Anfragen verwalten",
      "Verzoeken beheren",
      "Gérer les demandes",
      "Zarządzaj wnioskami",
      "Gestisci richieste",
    ],
    Pending: [
      "Ausstehend",
      "In afwachting",
      "En attente",
      "Oczekujące",
      "In sospeso",
    ],
    Approved: [
      "Genehmigt",
      "Goedgekeurd",
      "Approuvé",
      "Zatwierdzone",
      "Approvato",
    ],
    Rejected: ["Abgelehnt", "Afgewezen", "Rejeté", "Odrzucone", "Rifiutato"],
    "Create a Request": [
      "Anfrage erstellen",
      "Een verzoek indienen",
      "Créer une demande",
      "Utwórz wniosek",
      "Crea una richiesta",
    ],
    "Request Details": [
      "Anfragedetails",
      "Verzoekdetails",
      "Détails de la demande",
      "Szczegóły wniosku",
      "Dettagli richiesta",
    ],
    "All Requests": [
      "Alle Anfragen",
      "Alle verzoeken",
      "Toutes les demandes",
      "Wszystkie wnioski",
      "Tutte le richieste",
    ],
    "All Statuses": [
      "Alle Status",
      "Alle statussen",
      "Tous les statuts",
      "Wszystkie statusy",
      "Tutti gli stati",
    ],
    "Under Review": [
      "In Prüfung",
      "In beoordeling",
      "En cours d’examen",
      "W trakcie weryfikacji",
      "In revisione",
    ],
    Executed: ["Ausgeführt", "Uitgevoerd", "Exécuté", "Wykonano", "Eseguito"],
    "Define Transfer Conditions": [
      "Übertragungsbedingungen festlegen",
      "Overdrachtsvoorwaarden instellen",
      "Définir les conditions de transfert",
      "Określ warunki przekazania",
      "Definisci le condizioni di trasferimento",
    ],
    "Transfer Conditions": [
      "Übertragungsbedingungen",
      "Overdrachtsvoorwaarden",
      "Conditions de transfert",
      "Warunki przekazania",
      "Condizioni di trasferimento",
    ],
    "Invite a Lawyer": [
      "Anwalt einladen",
      "Nodig een advocaat uit",
      "Inviter un avocat",
      "Zaproś prawnika",
      "Invita un avvocato",
    ],
    "Lawyer Full Name": [
      "Vollständiger Name des Anwalts",
      "Volledige naam advocaat",
      "Nom complet de l’avocat",
      "Imię i nazwisko prawnika",
      "Nome completo dell’avvocato",
    ],
    "Lawyer Email": [
      "E-Mail des Anwalts",
      "E-mailadres advocaat",
      "E-mail de l’avocat",
      "E-mail prawnika",
      "Email dell’avvocato",
    ],
    "Assign a Lawyer": [
      "Anwalt zuweisen",
      "Wijs een advocaat toe",
      "Attribuer un avocat",
      "Przypisz prawnika",
      "Assegna un avvocato",
    ],
    "Available Lawyers": [
      "Verfügbare Anwälte",
      "Beschikbare advocaten",
      "Avocats disponibles",
      "Dostępni prawnicy",
      "Avvocati disponibili",
    ],
    "Select a lawyer": [
      "Anwalt auswählen",
      "Selecteer een advocaat",
      "Sélectionner un avocat",
      "Wybierz prawnika",
      "Seleziona un avvocato",
    ],
    "Assigned Lawyers": [
      "Zugewiesene Anwälte",
      "Toegewezen advocaten",
      "Avocats attribués",
      "Przypisani prawnicy",
      "Avvocati assegnati",
    ],
    "PERSONAL INFORMATION": [
      "PERSÖNLICHE INFORMATIONEN",
      "PERSOONLIJKE INFORMATIE",
      "INFORMATIONS PERSONNELLES",
      "DANE OSOBOWE",
      "INFORMAZIONI PERSONALI",
    ],
    "Manage your account": [
      "Konto verwalten",
      "Beheer uw account",
      "Gérer votre compte",
      "Zarządzaj kontem",
      "Gestisci il tuo account",
    ],
    "Account Details": [
      "Kontodetails",
      "Accountgegevens",
      "Détails du compte",
      "Szczegóły konta",
      "Dettagli account",
    ],
    "Loading...": [
      "Wird geladen...",
      "Laden...",
      "Chargement...",
      "Ładowanie...",
      "Caricamento...",
    ],
    "Loading role...": [
      "Rolle wird geladen...",
      "Rol laden...",
      "Chargement du rôle...",
      "Ładowanie roli...",
      "Caricamento ruolo...",
    ],
    "Edit Personal Information": [
      "Persönliche Informationen bearbeiten",
      "Persoonlijke informatie bewerken",
      "Modifier les informations personnelles",
      "Edytuj dane osobowe",
      "Modifica informazioni personali",
    ],
    "Change Password": [
      "Passwort ändern",
      "Wachtwoord wijzigen",
      "Modifier le mot de passe",
      "Zmień hasło",
      "Cambia password",
    ],
    "Current Password": [
      "Aktuelles Passwort",
      "Huidig wachtwoord",
      "Mot de passe actuel",
      "Obecne hasło",
      "Password attuale",
    ],
    "New Password": [
      "Neues Passwort",
      "Nieuw wachtwoord",
      "Nouveau mot de passe",
      "Nowe hasło",
      "Nuova password",
    ],
    "SYSTEM ADMINISTRATION": [
      "SYSTEMVERWALTUNG",
      "SYSTEEMBEHEER",
      "ADMINISTRATION DU SYSTÈME",
      "ADMINISTRACJA SYSTEMU",
      "AMMINISTRAZIONE DEL SISTEMA",
    ],
    "Administrator Overview": [
      "Administratorübersicht",
      "Beheerdersoverzicht",
      "Vue administrateur",
      "Przegląd administratora",
      "Panoramica amministratore",
    ],
    "Refresh data": [
      "Daten aktualisieren",
      "Gegevens vernieuwen",
      "Actualiser les données",
      "Odśwież dane",
      "Aggiorna dati",
    ],
    "Registered users": [
      "Registrierte Benutzer",
      "Geregistreerde gebruikers",
      "Utilisateurs enregistrés",
      "Zarejestrowani użytkownicy",
      "Utenti registrati",
    ],
    Owners: [
      "Eigentümer",
      "Eigenaren",
      "Propriétaires",
      "Właściciele",
      "Proprietari",
    ],
    "All requests": [
      "Alle Anfragen",
      "Alle verzoeken",
      "Toutes les demandes",
      "Wszystkie wnioski",
      "Tutte le richieste",
    ],
    "Awaiting action": [
      "Warten auf Aktion",
      "Wacht op actie",
      "En attente d’action",
      "Oczekuje na działanie",
      "In attesa di azione",
    ],
    "Executed transfers": [
      "Ausgeführte Übertragungen",
      "Uitgevoerde overdrachten",
      "Transferts exécutés",
      "Wykonane przekazania",
      "Trasferimenti eseguiti",
    ],
    "SYSTEM ACCOUNTABILITY": [
      "SYSTEMNACHVOLLZIEHBARKEIT",
      "SYSTEEMVERANTWOORDING",
      "RESPONSABILITÉ DU SYSTÈME",
      "ROZLICZALNOŚĆ SYSTEMU",
      "RESPONSABILITÀ DEL SISTEMA",
    ],
    "Refresh log": [
      "Protokoll aktualisieren",
      "Log vernieuwen",
      "Actualiser le journal",
      "Odśwież dziennik",
      "Aggiorna registro",
    ],
    "All platform activity": [
      "Alle Plattformaktivitäten",
      "Alle platformactiviteiten",
      "Toute l’activité de la plateforme",
      "Cała aktywność platformy",
      "Tutte le attività della piattaforma",
    ],
    Action: ["Aktion", "Actie", "Action", "Działanie", "Azione"],
    Details: ["Details", "Details", "Détails", "Szczegóły", "Dettagli"],
    User: ["Benutzer", "Gebruiker", "Utilisateur", "Użytkownik", "Utente"],
    Admin: [
      "Administrator",
      "Beheerder",
      "Administrateur",
      "Administrator",
      "Amministratore",
    ],
    Date: ["Datum", "Datum", "Date", "Data", "Data"],
    "Administrator Profile": [
      "Administratorprofil",
      "Beheerdersprofiel",
      "Profil administrateur",
      "Profil administratora",
      "Profilo amministratore",
    ],
    "Account ID": [
      "Konto-ID",
      "Account-ID",
      "ID du compte",
      "ID konta",
      "ID account",
    ],
    "Account Created": [
      "Konto erstellt",
      "Account aangemaakt",
      "Compte créé",
      "Data utworzenia konta",
      "Account creato",
    ],
    "Account Status": [
      "Kontostatus",
      "Accountstatus",
      "État du compte",
      "Status konta",
      "Stato account",
    ],
    Active: ["Aktiv", "Actief", "Actif", "Aktywny", "Attivo"],
    "Open navigation": [
      "Navigation öffnen",
      "Navigatie openen",
      "Ouvrir la navigation",
      "Otwórz nawigację",
      "Apri navigazione",
    ],
    "Close navigation": [
      "Navigation schließen",
      "Navigatie sluiten",
      "Fermer la navigation",
      "Zamknij nawigację",
      "Chiudi navigazione",
    ],
    "Switch to light theme": [
      "Zum hellen Design wechseln",
      "Overschakelen naar licht thema",
      "Passer au thème clair",
      "Przełącz na jasny motyw",
      "Passa al tema chiaro",
    ],
    "Switch to dark theme": [
      "Zum dunklen Design wechseln",
      "Overschakelen naar donker thema",
      "Passer au thème sombre",
      "Przełącz na ciemny motyw",
      "Passa al tema scuro",
    ],
    Light: ["Hell", "Licht", "Clair", "Jasny", "Chiaro"],
    Dark: ["Dunkel", "Donker", "Sombre", "Ciemny", "Scuro"],
    "YOUR WORKSPACE": [
      "IHR ARBEITSBEREICH",
      "UW WERKRUIMTE",
      "VOTRE ESPACE",
      "TWÓJ OBSZAR ROBOCZY",
      "LA TUA AREA DI LAVORO",
    ],
    "PRIVATE WORKSPACE": [
      "PRIVATER ARBEITSBEREICH",
      "PRIVÉWERKRUIMTE",
      "ESPACE PRIVÉ",
      "PRYWATNY OBSZAR ROBOCZY",
      "AREA PRIVATA",
    ],
    "ACCOUNT OVERVIEW": [
      "KONTOÜBERSICHT",
      "ACCOUNTOVERZICHT",
      "APERÇU DU COMPTE",
      "PRZEGLĄD KONTA",
      "PANORAMICA ACCOUNT",
    ],
    "Your LEGACY workspace at a glance.": [
      "Ihr LEGACY-Arbeitsbereich auf einen Blick.",
      "Uw LEGACY-werkruimte in één oogopslag.",
      "Votre espace LEGACY en un coup d’œil.",
      "Twój obszar LEGACY w skrócie.",
      "La tua area LEGACY a colpo d’occhio.",
    ],
    "Loading your account information…": [
      "Kontoinformationen werden geladen…",
      "Accountgegevens laden…",
      "Chargement des informations du compte…",
      "Ładowanie informacji o koncie…",
      "Caricamento delle informazioni account…",
    ],
    "Your assets": [
      "Ihre Vermögenswerte",
      "Uw bezittingen",
      "Vos actifs",
      "Twoje aktywa",
      "I tuoi beni",
    ],
    "Assets you can access": [
      "Vermögenswerte, auf die Sie zugreifen können",
      "Bezittingen waartoe u toegang hebt",
      "Actifs auxquels vous avez accès",
      "Aktywa, do których masz dostęp",
      "Beni a cui puoi accedere",
    ],
    "Estimated value": [
      "Geschätzter Wert",
      "Geschatte waarde",
      "Valeur estimée",
      "Szacowana wartość",
      "Valore stimato",
    ],
    "Manage your LEGACY account": [
      "Ihr LEGACY-Konto verwalten",
      "Beheer uw LEGACY-account",
      "Gérer votre compte LEGACY",
      "Zarządzaj kontem LEGACY",
      "Gestisci il tuo account LEGACY",
    ],
    "Manage assets": [
      "Vermögenswerte verwalten",
      "Beheer bezittingen",
      "Gérer les actifs",
      "Zarządzaj aktywami",
      "Gestisci i beni",
    ],
    "View requests": [
      "Anfragen anzeigen",
      "Bekijk verzoeken",
      "Voir les demandes",
      "Zobacz wnioski",
      "Visualizza richieste",
    ],
    "Review transfer conditions": [
      "Übertragungsbedingungen prüfen",
      "Controleer overdrachtsvoorwaarden",
      "Examiner les conditions de transfert",
      "Sprawdź warunki przekazania",
      "Esamina le condizioni di trasferimento",
    ],
    "Open documents": [
      "Dokumente öffnen",
      "Documenten openen",
      "Ouvrir les documents",
      "Otwórz dokumenty",
      "Apri documenti",
    ],
    "ACCOUNT SECURITY": [
      "KONTOSICHERHEIT",
      "ACCOUNTBEVEILIGING",
      "SÉCURITÉ DU COMPTE",
      "BEZPIECZEŃSTWO KONTA",
      "SICUREZZA ACCOUNT",
    ],
    "Secure Workspace": [
      "Sicherer Arbeitsbereich",
      "Veilige werkruimte",
      "Espace sécurisé",
      "Bezpieczny obszar roboczy",
      "Area di lavoro sicura",
    ],
    "PAGE INTRODUCTION": [
      "SEITENEINFÜHRUNG",
      "PAGINA-INLEIDING",
      "PRÉSENTATION DE LA PAGE",
      "WPROWADZENIE DO STRONY",
      "INTRODUZIONE ALLA PAGINA",
    ],
    "Register assets, monitor their estimated value, and organize their inheritance distribution.":
      [
        "Registrieren Sie Vermögenswerte, überwachen Sie ihren geschätzten Wert und organisieren Sie die Erbverteilung.",
        "Registreer bezittingen, houd hun geschatte waarde bij en organiseer de verdeling van de erfenis.",
        "Enregistrez les actifs, suivez leur valeur estimée et organisez leur répartition successorale.",
        "Rejestruj aktywa, monitoruj ich szacowaną wartość i organizuj podział spadku.",
        "Registra i beni, monitora il loro valore stimato e organizza la distribuzione ereditaria.",
      ],
    "Estimated Total Value": [
      "Geschätzter Gesamtwert",
      "Geschatte totale waarde",
      "Valeur totale estimée",
      "Szacowana wartość łączna",
      "Valore totale stimato",
    ],
    "Register Asset": [
      "Vermögenswert registrieren",
      "Bezitting registreren",
      "Enregistrer un actif",
      "Zarejestruj aktywo",
      "Registra bene",
    ],
    "Select an asset and decide how its shares are distributed among your beneficiaries.":
      [
        "Wählen Sie einen Vermögenswert und legen Sie fest, wie seine Anteile unter den Begünstigten verteilt werden.",
        "Selecteer een bezitting en bepaal hoe de aandelen onder uw begunstigden worden verdeeld.",
        "Sélectionnez un actif et décidez comment ses parts seront réparties entre les bénéficiaires.",
        "Wybierz aktywo i zdecyduj, jak jego udziały zostaną rozdzielone między beneficjentów.",
        "Seleziona un bene e decidi come distribuire le quote tra i beneficiari.",
      ],
    "Assign Beneficiary": [
      "Begünstigten zuweisen",
      "Begunstigde toewijzen",
      "Attribuer un bénéficiaire",
      "Przypisz beneficjenta",
      "Assegna beneficiario",
    ],
    "CURRENT ALLOCATION": [
      "AKTUELLE ZUTEILUNG",
      "HUIDIGE VERDELING",
      "RÉPARTITION ACTUELLE",
      "OBECNY PRZYDZIAŁ",
      "ASSEGNAZIONE ATTUALE",
    ],
    "Allocated:": [
      "Zugewiesen:",
      "Toegewezen:",
      "Attribué :",
      "Przydzielono:",
      "Assegnato:",
    ],
    "Remaining:": [
      "Verbleibend:",
      "Resterend:",
      "Restant :",
      "Pozostało:",
      "Rimanente:",
    ],
    "REGISTERED ASSETS": [
      "REGISTRIERTE VERMÖGENSWERTE",
      "GEREGISTREERDE BEZITTINGEN",
      "ACTIFS ENREGISTRÉS",
      "ZAREJESTROWANE AKTYWA",
      "BENI REGISTRATI",
    ],
    "Registration Date": [
      "Registrierungsdatum",
      "Registratiedatum",
      "Date d’enregistrement",
      "Data rejestracji",
      "Data di registrazione",
    ],
    "INHERITANCE SAFEGUARDS": [
      "ERBSCHAFTSSCHUTZ",
      "ERFENISBESCHERMING",
      "GARANTIES SUCCESSORALES",
      "ZABEZPIECZENIA SPADKOWE",
      "TUTELE EREDITARIE",
    ],
    "How a transfer is protected": [
      "So wird eine Übertragung geschützt",
      "Hoe een overdracht wordt beschermd",
      "Comment un transfert est protégé",
      "Jak chroniony jest transfer",
      "Come viene protetto un trasferimento",
    ],
    "Request submitted": [
      "Anfrage eingereicht",
      "Verzoek ingediend",
      "Demande soumise",
      "Wniosek złożony",
      "Richiesta inviata",
    ],
    "Owner review": [
      "Prüfung durch den Eigentümer",
      "Beoordeling door eigenaar",
      "Examen par le propriétaire",
      "Weryfikacja właściciela",
      "Revisione del proprietario",
    ],
    "Independent checks": [
      "Unabhängige Prüfungen",
      "Onafhankelijke controles",
      "Vérifications indépendantes",
      "Niezależne kontrole",
      "Verifiche indipendenti",
    ],
    "Evidence and waiting period": [
      "Nachweise und Wartezeit",
      "Bewijs en wachttijd",
      "Preuves et délai d’attente",
      "Dowody i okres oczekiwania",
      "Prove e periodo di attesa",
    ],
    Execution: [
      "Ausführung",
      "Uitvoering",
      "Exécution",
      "Wykonanie",
      "Esecuzione",
    ],
    "STEP 1": ["SCHRITT 1", "STAP 1", "ÉTAPE 1", "KROK 1", "PASSAGGIO 1"],
    "Select an asset": [
      "Vermögenswert auswählen",
      "Selecteer een bezitting",
      "Sélectionner un actif",
      "Wybierz aktywo",
      "Seleziona un bene",
    ],
    "STEP 2": ["SCHRITT 2", "STAP 2", "ÉTAPE 2", "KROK 2", "PASSAGGIO 2"],
    "Conditions for this asset": [
      "Bedingungen für diesen Vermögenswert",
      "Voorwaarden voor deze bezitting",
      "Conditions pour cet actif",
      "Warunki dla tego aktywa",
      "Condizioni per questo bene",
    ],
    "Owner controls": [
      "Einstellungen des Eigentümers",
      "Instellingen eigenaar",
      "Contrôles du propriétaire",
      "Ustawienia właściciela",
      "Controlli del proprietario",
    ],
    "Required approvals": [
      "Erforderliche Genehmigungen",
      "Vereiste goedkeuringen",
      "Approbations requises",
      "Wymagane zatwierdzenia",
      "Approvazioni richieste",
    ],
    "Beneficiary approval is required": [
      "Genehmigung des Begünstigten erforderlich",
      "Goedkeuring van begunstigde vereist",
      "Approbation du bénéficiaire requise",
      "Wymagana zgoda beneficjenta",
      "È richiesta l’approvazione del beneficiario",
    ],
    "Every other assigned beneficiary must approve": [
      "Alle anderen zugewiesenen Begünstigten müssen zustimmen",
      "Alle andere toegewezen begunstigden moeten goedkeuren",
      "Tous les autres bénéficiaires désignés doivent approuver",
      "Każdy inny przypisany beneficjent musi zatwierdzić",
      "Tutti gli altri beneficiari assegnati devono approvare",
    ],
    "Assigned lawyer verification is required": [
      "Prüfung durch den zugewiesenen Anwalt erforderlich",
      "Verificatie door toegewezen advocaat vereist",
      "Vérification par l’avocat désigné requise",
      "Wymagana weryfikacja przez przypisanego prawnika",
      "È richiesta la verifica dell’avvocato assegnato",
    ],
    "Required documents": [
      "Erforderliche Dokumente",
      "Vereiste documenten",
      "Documents requis",
      "Wymagane dokumenty",
      "Documenti richiesti",
    ],
    "Death certificate": [
      "Sterbeurkunde",
      "Overlijdensakte",
      "Acte de décès",
      "Akt zgonu",
      "Certificato di morte",
    ],
    "Identity document": [
      "Identitätsdokument",
      "Identiteitsbewijs",
      "Pièce d’identité",
      "Dokument tożsamości",
      "Documento d’identità",
    ],
    "Cooling-off period (days)": [
      "Bedenkzeit (Tage)",
      "Bedenktijd (dagen)",
      "Délai de réflexion (jours)",
      "Okres karencji (dni)",
      "Periodo di attesa (giorni)",
    ],
    "Save these conditions": [
      "Diese Bedingungen speichern",
      "Sla deze voorwaarden op",
      "Enregistrer ces conditions",
      "Zapisz te warunki",
      "Salva queste condizioni",
    ],
    "LEGAL SUPPORT": [
      "RECHTLICHE UNTERSTÜTZUNG",
      "JURIDISCHE ONDERSTEUNING",
      "ASSISTANCE JURIDIQUE",
      "WSPARCIE PRAWNE",
      "SUPPORTO LEGALE",
    ],
    "Invite a lawyer": [
      "Anwalt einladen",
      "Nodig een advocaat uit",
      "Inviter un avocat",
      "Zaproś prawnika",
      "Invita un avvocato",
    ],
    "Create lawyer invitation": [
      "Anwalts-Einladung erstellen",
      "Maak advocaatuitnodiging",
      "Créer une invitation pour un avocat",
      "Utwórz zaproszenie dla prawnika",
      "Crea invito per avvocato",
    ],
    "Assign a lawyer to this asset": [
      "Diesem Vermögenswert einen Anwalt zuweisen",
      "Wijs een advocaat toe aan deze bezitting",
      "Attribuer un avocat à cet actif",
      "Przypisz prawnika do tego aktywa",
      "Assegna un avvocato a questo bene",
    ],
    "Currently assigned": [
      "Derzeit zugewiesen",
      "Momenteel toegewezen",
      "Actuellement attribué",
      "Obecnie przypisany",
      "Attualmente assegnato",
    ],
    "No lawyers assigned yet.": [
      "Noch keine Anwälte zugewiesen.",
      "Nog geen advocaten toegewezen.",
      "Aucun avocat attribué pour le moment.",
      "Nie przypisano jeszcze prawników.",
      "Nessun avvocato assegnato.",
    ],
    "QUICK START GUIDE": [
      "SCHNELLSTARTANLEITUNG",
      "SNELSTARTGIDS",
      "GUIDE DE DÉMARRAGE RAPIDE",
      "SZYBKI PRZEWODNIK",
      "GUIDA RAPIDA",
    ],
    "Owner guide": [
      "Anleitung für Eigentümer",
      "Handleiding voor eigenaar",
      "Guide du propriétaire",
      "Przewodnik właściciela",
      "Guida del proprietario",
    ],
    "Beneficiary guide": [
      "Anleitung für Begünstigte",
      "Handleiding voor begunstigde",
      "Guide du bénéficiaire",
      "Przewodnik beneficjenta",
      "Guida del beneficiario",
    ],
    "Lawyer guide": [
      "Anleitung für Anwälte",
      "Handleiding voor advocaat",
      "Guide de l’avocat",
      "Przewodnik prawnika",
      "Guida dell’avvocato",
    ],
    "What the main sections do": [
      "Aufgaben der Hauptbereiche",
      "Wat de hoofdsecties doen",
      "Rôle des sections principales",
      "Funkcje głównych sekcji",
      "Funzioni delle sezioni principali",
    ],
    Profile: ["Profil", "Profiel", "Profil", "Profil", "Profilo"],
    "Save Changes": [
      "Änderungen speichern",
      "Wijzigingen opslaan",
      "Enregistrer les modifications",
      "Zapisz zmiany",
      "Salva modifiche",
    ],
    "Update Password": [
      "Passwort aktualisieren",
      "Wachtwoord bijwerken",
      "Mettre à jour le mot de passe",
      "Zaktualizuj hasło",
      "Aggiorna password",
    ],
    "Submit Request": [
      "Anfrage senden",
      "Verzoek indienen",
      "Soumettre une demande",
      "Wyślij wniosek",
      "Invia richiesta",
    ],
    Filter: ["Filter", "Filter", "Filtrer", "Filtruj", "Filtra"],
    Status: ["Status", "Status", "Statut", "Status", "Stato"],
    Actions: ["Aktionen", "Acties", "Actions", "Działania", "Azioni"],
    "No activity has been recorded yet.": [
      "Es wurden noch keine Aktivitäten aufgezeichnet.",
      "Er zijn nog geen activiteiten vastgelegd.",
      "Aucune activité n’a encore été enregistrée.",
      "Nie zarejestrowano jeszcze żadnej aktywności.",
      "Nessuna attività è stata ancora registrata.",
    ],
    "No document records yet. Add your first record.": [
      "Noch keine Dokumente vorhanden. Fügen Sie Ihren ersten Eintrag hinzu.",
      "Nog geen documentgegevens. Voeg uw eerste record toe.",
      "Aucun document pour le moment. Ajoutez votre premier enregistrement.",
      "Brak dokumentów. Dodaj pierwszy wpis.",
      "Nessun documento registrato. Aggiungi il primo record.",
    ],
    "LEGACY. Protect what matters. Plan what comes next.": [
      "LEGACY. Schützen Sie, was wichtig ist. Planen Sie, was kommt.",
      "LEGACY. Bescherm wat belangrijk is. Plan wat volgt.",
      "LEGACY. Protégez ce qui compte. Préparez la suite.",
      "LEGACY. Chroń to, co ważne. Planuj przyszłość.",
      "LEGACY. Proteggi ciò che conta. Pianifica ciò che verrà.",
    ],
    "Enter your email": [
      "Geben Sie Ihre E-Mail-Adresse ein",
      "Vul uw e-mailadres in",
      "Saisissez votre adresse e-mail",
      "Wpisz swój adres e-mail",
      "Inserisci la tua email",
    ],
    "Enter your password": [
      "Geben Sie Ihr Passwort ein",
      "Vul uw wachtwoord in",
      "Saisissez votre mot de passe",
      "Wpisz swoje hasło",
      "Inserisci la password",
    ],
    "Enter your full name": [
      "Geben Sie Ihren vollständigen Namen ein",
      "Vul uw volledige naam in",
      "Saisissez votre nom complet",
      "Wpisz swoje imię i nazwisko",
      "Inserisci il nome completo",
    ],
    "At least 10 characters": [
      "Mindestens 10 Zeichen",
      "Minimaal 10 tekens",
      "Au moins 10 caractères",
      "Co najmniej 10 znaków",
      "Almeno 10 caratteri",
    ],
    "Create Password": [
      "Passwort erstellen",
      "Wachtwoord aanmaken",
      "Créer un mot de passe",
      "Utwórz hasło",
      "Crea password",
    ],
    "Confirm Password": [
      "Passwort bestätigen",
      "Wachtwoord bevestigen",
      "Confirmer le mot de passe",
      "Potwierdź hasło",
      "Conferma password",
    ],
    "Activate Account": [
      "Konto aktivieren",
      "Account activeren",
      "Activer le compte",
      "Aktywuj konto",
      "Attiva account",
    ],
    "Account Type": [
      "Kontotyp",
      "Accounttype",
      "Type de compte",
      "Typ konta",
      "Tipo di account",
    ],
    "Activation Token": [
      "Aktivierungstoken",
      "Activeringstoken",
      "Jeton d’activation",
      "Token aktywacyjny",
      "Token di attivazione",
    ],
    Beneficiary: [
      "Begünstigter",
      "Begunstigde",
      "Bénéficiaire",
      "Beneficjent",
      "Beneficiario",
    ],
    Lawyer: ["Anwalt", "Advocaat", "Avocat", "Prawnik", "Avvocato"],
    Dashboard: [
      "Übersicht",
      "Dashboard",
      "Tableau de bord",
      "Pulpit",
      "Dashboard",
    ],
    "My Assets": [
      "Meine Vermögenswerte",
      "Mijn bezittingen",
      "Mes biens",
      "Moje aktywa",
      "I miei beni",
    ],
    Beneficiaries: [
      "Begünstigte",
      "Begunstigden",
      "Bénéficiaires",
      "Beneficjenci",
      "Beneficiari",
    ],
    "Transfer Rules": [
      "Übertragungsregeln",
      "Overdrachtsregels",
      "Règles de transfert",
      "Zasady przekazania",
      "Regole di trasferimento",
    ],
    Requests: ["Anfragen", "Verzoeken", "Demandes", "Wnioski", "Richieste"],
    Documents: [
      "Dokumente",
      "Documenten",
      "Documents",
      "Dokumenty",
      "Documenti",
    ],
    "Audit Log": [
      "Prüfprotokoll",
      "Auditlogboek",
      "Journal d’audit",
      "Dziennik audytu",
      "Registro di controllo",
    ],
    "My Profile": [
      "Mein Profil",
      "Mijn profiel",
      "Mon profil",
      "Mój profil",
      "Il mio profilo",
    ],
    Assets: ["Vermögenswerte", "Bezittingen", "Biens", "Aktywa", "Beni"],
    "Register a New Asset": [
      "Neuen Vermögenswert registrieren",
      "Nieuw bezit registreren",
      "Enregistrer un nouveau bien",
      "Zarejestruj nowy składnik majątku",
      "Registra un nuovo bene",
    ],
    "Asset Name": [
      "Name des Vermögenswerts",
      "Naam van het bezit",
      "Nom du bien",
      "Nazwa składnika majątku",
      "Nome del bene",
    ],
    "Asset Type": [
      "Art des Vermögenswerts",
      "Soort bezit",
      "Type de bien",
      "Rodzaj aktywa",
      "Tipo di bene",
    ],
    "Estimated Value": [
      "Geschätzter Wert",
      "Geschatte waarde",
      "Valeur estimée",
      "Szacunkowa wartość",
      "Valore stimato",
    ],
    Description: [
      "Beschreibung",
      "Beschrijving",
      "Description",
      "Opis",
      "Descrizione",
    ],
    "Register Asset": [
      "Vermögenswert registrieren",
      "Bezit registreren",
      "Enregistrer le bien",
      "Zarejestruj aktywo",
      "Registra bene",
    ],
    "Assign Beneficiaries": [
      "Begünstigte zuweisen",
      "Begunstigden toewijzen",
      "Attribuer des bénéficiaires",
      "Przypisz beneficjentów",
      "Assegna beneficiari",
    ],
    "Select Asset": [
      "Vermögenswert auswählen",
      "Selecteer bezit",
      "Sélectionner un bien",
      "Wybierz aktywo",
      "Seleziona bene",
    ],
    "Select Beneficiary": [
      "Begünstigten auswählen",
      "Selecteer begunstigde",
      "Sélectionner un bénéficiaire",
      "Wybierz beneficjenta",
      "Seleziona beneficiario",
    ],
    "Share Percentage (%)": [
      "Anteil in Prozent (%)",
      "Aandeelpercentage (%)",
      "Pourcentage de part (%)",
      "Udział procentowy (%)",
      "Percentuale della quota (%)",
    ],
    "Assign Beneficiary": [
      "Begünstigten zuweisen",
      "Begunstigde toewijzen",
      "Attribuer le bénéficiaire",
      "Przypisz beneficjenta",
      "Assegna beneficiario",
    ],
    "Current Allocation": [
      "Aktuelle Verteilung",
      "Huidige verdeling",
      "Répartition actuelle",
      "Obecny przydział",
      "Ripartizione attuale",
    ],
    "Remaining:": [
      "Verbleibend:",
      "Resterend:",
      "Restant :",
      "Pozostało:",
      "Rimanente:",
    ],
    "No Assets Registered": [
      "Keine Vermögenswerte registriert",
      "Geen bezittingen geregistreerd",
      "Aucun bien enregistré",
      "Nie zarejestrowano aktywów",
      "Nessun bene registrato",
    ],
    "Manage Beneficiaries": [
      "Begünstigte verwalten",
      "Begunstigden beheren",
      "Gérer les bénéficiaires",
      "Zarządzaj beneficjentami",
      "Gestisci i beneficiari",
    ],
    "Add a Beneficiary": [
      "Begünstigten hinzufügen",
      "Begunstigde toevoegen",
      "Ajouter un bénéficiaire",
      "Dodaj beneficjenta",
      "Aggiungi beneficiario",
    ],
    "Add Beneficiary": [
      "Begünstigten hinzufügen",
      "Begunstigde toevoegen",
      "Ajouter un bénéficiaire",
      "Dodaj beneficjenta",
      "Aggiungi beneficiario",
    ],
    "Share this token securely with the beneficiary. It expires in 24 hours.": [
      "Teilen Sie dieses Token sicher mit dem Begünstigten. Es läuft nach 24 Stunden ab.",
      "Deel deze token veilig met de begunstigde. Deze verloopt na 24 uur.",
      "Partagez ce jeton en toute sécurité avec le bénéficiaire. Il expire dans 24 heures.",
      "Przekaż ten token beneficjentowi w bezpieczny sposób. Wygasa po 24 godzinach.",
      "Condividi questo token in modo sicuro con il beneficiario. Scade dopo 24 ore.",
    ],
    "Copy Token": [
      "Token kopieren",
      "Token kopiëren",
      "Copier le jeton",
      "Kopiuj token",
      "Copia token",
    ],
    "Registered Beneficiaries": [
      "Registrierte Begünstigte",
      "Geregistreerde begunstigden",
      "Bénéficiaires enregistrés",
      "Zarejestrowani beneficjenci",
      "Beneficiari registrati",
    ],
    "Full Name": [
      "Vollständiger Name",
      "Volledige naam",
      "Nom complet",
      "Imię i nazwisko",
      "Nome completo",
    ],
    Email: ["E-Mail", "E-mail", "E-mail", "E-mail", "Email"],
    "Assigned Assets": [
      "Zugewiesene Vermögenswerte",
      "Toegewezen bezittingen",
      "Biens attribués",
      "Przypisane aktywa",
      "Beni assegnati",
    ],
    "Registration Date": [
      "Registrierungsdatum",
      "Registratiedatum",
      "Date d’inscription",
      "Data rejestracji",
      "Data di registrazione",
    ],
    "Create a Request": [
      "Anfrage erstellen",
      "Verzoek aanmaken",
      "Créer une demande",
      "Utwórz wniosek",
      "Crea una richiesta",
    ],
    "Submit Request": [
      "Anfrage einreichen",
      "Verzoek indienen",
      "Soumettre la demande",
      "Wyślij wniosek",
      "Invia richiesta",
    ],
    "All Requests": [
      "Alle Anfragen",
      "Alle verzoeken",
      "Toutes les demandes",
      "Wszystkie wnioski",
      "Tutte le richieste",
    ],
    "All Statuses": [
      "Alle Status",
      "Alle statussen",
      "Tous les statuts",
      "Wszystkie statusy",
      "Tutti gli stati",
    ],
    Pending: [
      "Ausstehend",
      "In afwachting",
      "En attente",
      "Oczekujące",
      "In attesa",
    ],
    "Under Review": [
      "In Prüfung",
      "In beoordeling",
      "En cours d’examen",
      "W trakcie weryfikacji",
      "In revisione",
    ],
    Approved: [
      "Genehmigt",
      "Goedgekeurd",
      "Approuvé",
      "Zatwierdzono",
      "Approvato",
    ],
    Rejected: ["Abgelehnt", "Afgewezen", "Rejeté", "Odrzucono", "Rifiutato"],
    Executed: ["Ausgeführt", "Uitgevoerd", "Exécuté", "Wykonano", "Eseguito"],
    Action: ["Aktion", "Actie", "Action", "Działanie", "Azione"],
    Details: ["Details", "Details", "Détails", "Szczegóły", "Dettagli"],
    User: ["Benutzer", "Gebruiker", "Utilisateur", "Użytkownik", "Utente"],
    Admin: [
      "Administrator",
      "Beheerder",
      "Administrateur",
      "Administrator",
      "Amministratore",
    ],
    Date: ["Datum", "Datum", "Date", "Data", "Data"],
    Name: ["Name", "Naam", "Nom", "Nazwa", "Nome"],
    Role: ["Rolle", "Rol", "Rôle", "Rola", "Ruolo"],
    Type: ["Typ", "Type", "Type", "Typ", "Tipo"],
    When: ["Wann", "Wanneer", "Quand", "Kiedy", "Quando"],
    Open: ["Öffnen", "Openen", "Ouvrir", "Otwórz", "Apri"],
    Review: ["Prüfen", "Beoordelen", "Examiner", "Sprawdź", "Esamina"],
    Conditions: [
      "Bedingungen",
      "Voorwaarden",
      "Conditions",
      "Warunki",
      "Condizioni",
    ],
    "Approval Flow": [
      "Genehmigungsablauf",
      "Goedkeuringsproces",
      "Processus d’approbation",
      "Proces zatwierdzania",
      "Flusso di approvazione",
    ],
    "Select Your Asset": [
      "Wählen Sie Ihren Vermögenswert",
      "Selecteer uw bezit",
      "Sélectionnez votre bien",
      "Wybierz swoje aktywo",
      "Seleziona il tuo bene",
    ],
    "Configure Your Transfer": [
      "Übertragung konfigurieren",
      "Uw overdracht configureren",
      "Configurer votre transfert",
      "Skonfiguruj przekazanie",
      "Configura il trasferimento",
    ],
    "Define how and when your assets should be transferred to your beneficiaries.":
      [
        "Legen Sie fest, wie und wann Ihre Vermögenswerte an Ihre Begünstigten übertragen werden sollen.",
        "Bepaal hoe en wanneer uw bezittingen aan uw begunstigden moeten worden overgedragen.",
        "Définissez comment et quand vos biens doivent être transférés à vos bénéficiaires.",
        "Określ, jak i kiedy Twoje aktywa mają zostać przekazane beneficjentom.",
        "Definisci come e quando i tuoi beni devono essere trasferiti ai beneficiari.",
      ],
    "Choose the asset for which you want to create a new transfer rule.": [
      "Wählen Sie den Vermögenswert aus, für den Sie eine neue Übertragungsregel erstellen möchten.",
      "Kies het bezit waarvoor u een nieuwe overdrachtsregel wilt maken.",
      "Choisissez le bien pour lequel vous souhaitez créer une nouvelle règle de transfert.",
      "Wybierz aktywo, dla którego chcesz utworzyć nową zasadę przekazania.",
      "Scegli il bene per cui vuoi creare una nuova regola di trasferimento.",
    ],
    "Choose an asset you own or one assigned to your account to view its current conditions.":
      [
        "Wählen Sie einen Vermögenswert, der Ihnen gehört oder Ihrem Konto zugewiesen ist, um die aktuellen Bedingungen anzuzeigen.",
        "Kies een bezit dat van u is of aan uw account is toegewezen om de huidige voorwaarden te bekijken.",
        "Choisissez un bien qui vous appartient ou qui est attribué à votre compte pour voir ses conditions actuelles.",
        "Wybierz aktywo należące do Ciebie lub przypisane do konta, aby zobaczyć jego warunki.",
        "Scegli un bene di tua proprietà o assegnato al tuo account per visualizzarne le condizioni.",
      ],
    "Select an asset to see its transfer conditions.": [
      "Wählen Sie einen Vermögenswert aus, um dessen Übertragungsbedingungen anzuzeigen.",
      "Selecteer een bezit om de overdrachtsvoorwaarden te bekijken.",
      "Sélectionnez un bien pour voir ses conditions de transfert.",
      "Wybierz aktywo, aby zobaczyć warunki przekazania.",
      "Seleziona un bene per visualizzare le condizioni di trasferimento.",
    ],
    "Save these conditions": [
      "Diese Bedingungen speichern",
      "Deze voorwaarden opslaan",
      "Enregistrer ces conditions",
      "Zapisz te warunki",
      "Salva queste condizioni",
    ],
    "Assign lawyer": [
      "Anwalt zuweisen",
      "Advocaat toewijzen",
      "Attribuer un avocat",
      "Przypisz prawnika",
      "Assegna avvocato",
    ],
    "Available lawyers": [
      "Verfügbare Anwälte",
      "Beschikbare advocaten",
      "Avocats disponibles",
      "Dostępni prawnicy",
      "Avvocati disponibili",
    ],
    "Select a lawyer": [
      "Anwalt auswählen",
      "Selecteer een advocaat",
      "Sélectionner un avocat",
      "Wybierz prawnika",
      "Seleziona un avvocato",
    ],
    "Create lawyer invitation": [
      "Anwaltseinladung erstellen",
      "Uitnodiging voor advocaat maken",
      "Créer une invitation pour un avocat",
      "Utwórz zaproszenie dla prawnika",
      "Crea invito per avvocato",
    ],
    "Upload file (PDF, JPG or PNG; maximum 5 MB)": [
      "Datei hochladen (PDF, JPG oder PNG; maximal 5 MB)",
      "Bestand uploaden (PDF, JPG of PNG; maximaal 5 MB)",
      "Téléverser un fichier (PDF, JPG ou PNG ; 5 Mo maximum)",
      "Prześlij plik (PDF, JPG lub PNG; maks. 5 MB)",
      "Carica file (PDF, JPG o PNG; massimo 5 MB)",
    ],
    "Save / Upload Document": [
      "Dokument speichern / hochladen",
      "Document opslaan / uploaden",
      "Enregistrer / téléverser le document",
      "Zapisz / prześlij dokument",
      "Salva / carica documento",
    ],
    "No document records yet. Add your first record.": [
      "Noch keine Dokumente vorhanden. Fügen Sie den ersten Eintrag hinzu.",
      "Er zijn nog geen documentgegevens. Voeg uw eerste record toe.",
      "Aucun document enregistré. Ajoutez votre premier document.",
      "Brak dokumentów. Dodaj pierwszy wpis.",
      "Nessun documento registrato. Aggiungi il primo.",
    ],
    "Add the people who may inherit and set each person's share. Check that the total allocation does not exceed 100%.":
      [
        "Fügen Sie mögliche Erben hinzu und legen Sie deren Anteile fest. Die Gesamtzuweisung darf 100 % nicht überschreiten.",
        "Voeg mogelijke erfgenamen toe en stel hun aandeel in. De totale verdeling mag niet hoger zijn dan 100%.",
        "Ajoutez les personnes susceptibles d’hériter et définissez leur part. La répartition totale ne doit pas dépasser 100 %.",
        "Dodaj osoby uprawnione do dziedziczenia i określ ich udziały. Łączny przydział nie może przekroczyć 100%.",
        "Aggiungi i possibili eredi e definisci la quota di ciascuno. La ripartizione totale non può superare il 100%.",
      ],
    "Administrator execution approval is required": [
      "Die Ausführungsfreigabe durch einen Administrator ist erforderlich",
      "Goedkeuring van uitvoering door een beheerder is vereist",
      "L’approbation finale d’un administrateur est requise",
      "Wymagana jest zgoda administratora na wykonanie",
      "È richiesta l’approvazione dell’amministratore per l’esecuzione",
    ],
    "Asset records and permitted ownership or assignment details.": [
      "Vermögensdatensätze und zulässige Angaben zu Eigentum oder Zuweisung.",
      "Bezitsgegevens en toegestane informatie over eigendom of toewijzing.",
      "Dossiers des biens et informations autorisées sur la propriété ou l’attribution.",
      "Rejestry aktywów i dozwolone informacje o własności lub przypisaniu.",
      "Registri dei beni e dettagli consentiti su proprietà o assegnazione.",
    ],
    "Based only on assets you can access": [
      "Nur auf Grundlage der Vermögenswerte, auf die Sie zugreifen dürfen",
      "Alleen gebaseerd op bezittingen waartoe u toegang hebt",
      "Calculé uniquement à partir des biens auxquels vous avez accès",
      "Na podstawie wyłącznie aktywów, do których masz dostęp",
      "Basato solo sui beni a cui hai accesso",
    ],
    "Check request status and Audit Log. A submitted request is not the same as an approved or executed transfer.":
      [
        "Prüfen Sie den Antragsstatus und das Prüfprotokoll. Ein eingereichter Antrag ist keine genehmigte oder ausgeführte Übertragung.",
        "Controleer de status en het auditlogboek. Een ingediend verzoek is niet hetzelfde als een goedgekeurde of uitgevoerde overdracht.",
        "Consultez le statut de la demande et le journal d’audit. Une demande soumise n’est pas un transfert approuvé ou exécuté.",
        "Sprawdź status wniosku i dziennik audytu. Złożenie wniosku nie oznacza zatwierdzenia ani wykonania transferu.",
        "Controlla lo stato della richiesta e il registro di controllo. Una richiesta inviata non equivale a un trasferimento approvato o eseguito.",
      ],
    "Check the assets, transfer rules, requests, and documents linked to your account.":
      [
        "Prüfen Sie die mit Ihrem Konto verknüpften Vermögenswerte, Übertragungsregeln, Anfragen und Dokumente.",
        "Bekijk de bezittingen, overdrachtsregels, verzoeken en documenten die aan uw account zijn gekoppeld.",
        "Consultez les biens, règles de transfert, demandes et documents associés à votre compte.",
        "Sprawdź aktywa, zasady przekazania, wnioski i dokumenty powiązane z Twoim kontem.",
        "Controlla i beni, le regole di trasferimento, le richieste e i documenti associati al tuo account.",
      ],
    "Check whether the owner has completed their part and whether all required approvals are satisfied.":
      [
        "Prüfen Sie, ob der Eigentümer seinen Teil abgeschlossen hat und alle erforderlichen Genehmigungen vorliegen.",
        "Controleer of de eigenaar zijn deel heeft afgerond en alle vereiste goedkeuringen zijn verkregen.",
        "Vérifiez que le propriétaire a terminé sa partie et que toutes les approbations requises sont obtenues.",
        "Sprawdź, czy właściciel wykonał swoje zadanie i uzyskano wszystkie wymagane zgody.",
        "Verifica che il proprietario abbia completato la propria parte e che tutte le approvazioni richieste siano state ottenute.",
      ],
    "Complete the required checks.": [
      "Führen Sie die erforderlichen Prüfungen durch.",
      "Voer de vereiste controles uit.",
      "Effectuez les vérifications requises.",
      "Wykonaj wymagane kontrole.",
      "Completa i controlli richiesti.",
    ],
    "Conditions that must be met before a transfer can proceed.": [
      "Bedingungen, die vor einer Übertragung erfüllt sein müssen.",
      "Voorwaarden waaraan moet zijn voldaan voordat een overdracht kan plaatsvinden.",
      "Conditions à remplir avant qu’un transfert puisse avoir lieu.",
      "Warunki, które muszą zostać spełnione przed przekazaniem.",
      "Condizioni da soddisfare prima che il trasferimento possa procedere.",
    ],
    "Confirm that the submitted information is relevant and sufficient for the requested review.":
      [
        "Bestätigen Sie, dass die eingereichten Informationen für die Prüfung relevant und ausreichend sind.",
        "Controleer of de ingediende informatie relevant en voldoende is voor de beoordeling.",
        "Confirmez que les informations fournies sont pertinentes et suffisantes pour l’examen demandé.",
        "Potwierdź, że przekazane informacje są istotne i wystarczające do przeprowadzenia weryfikacji.",
        "Conferma che le informazioni inviate siano pertinenti e sufficienti per la revisione richiesta.",
      ],
    "Do not execute a transfer until every approval and verification required by that asset's rules is complete.":
      [
        "Führen Sie keine Übertragung aus, bevor alle gemäß den Regeln des Vermögenswerts erforderlichen Genehmigungen und Prüfungen abgeschlossen sind.",
        "Voer geen overdracht uit voordat alle goedkeuringen en controles volgens de regels voor het bezit zijn afgerond.",
        "N’exécutez aucun transfert avant que toutes les approbations et vérifications prévues par les règles du bien soient terminées.",
        "Nie wykonuj transferu, dopóki nie zostaną uzyskane wszystkie zgody i weryfikacje wymagane przez zasady danego aktywa.",
        "Non eseguire il trasferimento finché non sono state completate tutte le approvazioni e verifiche previste dalle regole del bene.",
      ],
    "Enter the invitation token shared with you and choose a password.": [
      "Geben Sie das mit Ihnen geteilte Einladungstoken ein und wählen Sie ein Passwort.",
      "Voer de uitnodigingstoken in die met u is gedeeld en kies een wachtwoord.",
      "Saisissez le jeton d’invitation qui vous a été communiqué et choisissez un mot de passe.",
      "Wpisz otrzymany token zaproszenia i wybierz hasło.",
      "Inserisci il token di invito che hai ricevuto e scegli una password.",
    ],
    "Examine the request and documents.": [
      "Prüfen Sie den Antrag und die Dokumente.",
      "Onderzoek het verzoek en de documenten.",
      "Examinez la demande et les documents.",
      "Przeanalizuj wniosek i dokumenty.",
      "Esamina la richiesta e i documenti.",
    ],
    "Identify whether lawyer verification is required and what evidence must be checked.":
      [
        "Stellen Sie fest, ob eine anwaltliche Prüfung erforderlich ist und welche Nachweise geprüft werden müssen.",
        "Bepaal of controle door een advocaat vereist is en welk bewijs moet worden gecontroleerd.",
        "Déterminez si une vérification par un avocat est requise et quelles pièces doivent être examinées.",
        "Ustal, czy wymagana jest weryfikacja prawnika i jakie dowody należy sprawdzić.",
        "Verifica se è richiesta la convalida dell’avvocato e quali prove devono essere controllate.",
      ],
    "If beneficiary approval is requested, review the details carefully and submit your decision through the available action.":
      [
        "Wenn die Zustimmung des Begünstigten angefordert wird, prüfen Sie die Angaben sorgfältig und geben Sie Ihre Entscheidung über die entsprechende Funktion ab.",
        "Als goedkeuring van de begunstigde wordt gevraagd, controleer dan zorgvuldig de gegevens en geef uw beslissing via de beschikbare actie door.",
        "Si l’approbation du bénéficiaire est demandée, examinez attentivement les détails et soumettez votre décision via l’action prévue.",
        "Jeśli wymagana jest zgoda beneficjenta, dokładnie sprawdź szczegóły i przekaż decyzję za pomocą dostępnej opcji.",
        "Se viene richiesta l’approvazione del beneficiario, esamina attentamente i dettagli e invia la decisione tramite l’azione disponibile.",
      ],
    "Keep an audit trail.": [
      "Sorgen Sie für einen Prüfpfad.",
      "Houd een controleerbaar logboek bij.",
      "Conservez une piste d’audit.",
      "Zachowuj ślad audytowy.",
      "Mantieni una traccia di controllo.",
    ],
    "Open assigned work.": [
      "Öffnen Sie die zugewiesenen Vorgänge.",
      "Open toegewezen taken.",
      "Ouvrez les tâches qui vous sont attribuées.",
      "Otwórz przypisane zadania.",
      "Apri le attività assegnate.",
    ],
    "Provide supporting documents.": [
      "Stellen Sie unterstützende Dokumente bereit.",
      "Lever ondersteunende documenten aan.",
      "Fournissez les pièces justificatives.",
      "Przekaż dokumenty potwierdzające.",
      "Fornisci i documenti di supporto.",
    ],
    "Read the conditions attached to each asset before submitting a request.": [
      "Lesen Sie vor dem Einreichen eines Antrags die Bedingungen des jeweiligen Vermögenswerts.",
      "Lees de voorwaarden van elk bezit voordat u een verzoek indient.",
      "Lisez les conditions associées à chaque bien avant de soumettre une demande.",
      "Przeczytaj warunki przypisane do każdego aktywa przed złożeniem wniosku.",
      "Leggi le condizioni associate a ciascun bene prima di inviare una richiesta.",
    ],
    "Read the request and its supporting documents. Move it through the available review statuses and record clear notes.":
      [
        "Lesen Sie den Antrag und die zugehörigen Dokumente. Aktualisieren Sie den Prüfstatus und hinterlegen Sie klare Anmerkungen.",
        "Lees het verzoek en de ondersteunende documenten. Werk de beoordelingsstatus bij en noteer duidelijke opmerkingen.",
        "Lisez la demande et ses justificatifs. Faites-la progresser dans les statuts de vérification disponibles et consignez des notes claires.",
        "Przeczytaj wniosek i dokumenty. Zmieniaj dostępny status weryfikacji i zapisuj jasne uwagi.",
        "Leggi la richiesta e i documenti allegati. Aggiorna lo stato di revisione e registra note chiare.",
      ],
    "Record your verification.": [
      "Dokumentieren Sie Ihre Prüfung.",
      "Leg uw verificatie vast.",
      "Enregistrez votre vérification.",
      "Zapisz wynik weryfikacji.",
      "Registra la verifica.",
    ],
    "Review asset details and rules.": [
      "Prüfen Sie die Vermögensdetails und Regeln.",
      "Bekijk de gegevens en regels van het bezit.",
      "Examinez les détails du bien et ses règles.",
      "Sprawdź szczegóły aktywa i zasady.",
      "Esamina i dettagli e le regole del bene.",
    ],
    "Review requests.": [
      "Prüfen Sie die Anfragen.",
      "Beoordeel verzoeken.",
      "Examinez les demandes.",
      "Rozpatruj wnioski.",
      "Esamina le richieste.",
    ],
    "Review the rule conditions.": [
      "Prüfen Sie die Regelbedingungen.",
      "Bekijk de voorwaarden van de regel.",
      "Examinez les conditions de la règle.",
      "Sprawdź warunki reguły.",
      "Esamina le condizioni della regola.",
    ],
    "Review the updated ownership, certificate, and Audit Log after execution.":
      [
        "Prüfen Sie nach der Ausführung die aktualisierten Eigentumsverhältnisse, das Zertifikat und das Prüfprotokoll.",
        "Controleer na uitvoering de bijgewerkte eigendomssituatie, het certificaat en het auditlogboek.",
        "Après l’exécution, vérifiez la propriété mise à jour, le certificat et le journal d’audit.",
        "Po wykonaniu sprawdź zaktualizowaną własność, certyfikat i dziennik audytu.",
        "Dopo l’esecuzione, controlla la proprietà aggiornata, il certificato e il registro di controllo.",
      ],
    "Review your assigned assets, displayed share, and recent activity.": [
      "Prüfen Sie Ihre zugewiesenen Vermögenswerte, Ihren angezeigten Anteil und die letzten Aktivitäten.",
      "Bekijk uw toegewezen bezittingen, weergegeven aandeel en recente activiteiten.",
      "Consultez les biens qui vous sont attribués, votre part affichée et les activités récentes.",
      "Sprawdź przypisane aktywa, wyświetlany udział i ostatnią aktywność.",
      "Controlla i beni assegnati, la quota visualizzata e le attività recenti.",
    ],
    "Set transfer rules.": [
      "Legen Sie Übertragungsregeln fest.",
      "Stel overdrachtsregels in.",
      "Définissez les règles de transfert.",
      "Ustal zasady przekazania.",
      "Imposta le regole di trasferimento.",
    ],
    "Submit a request when needed.": [
      "Reichen Sie bei Bedarf einen Antrag ein.",
      "Dien indien nodig een verzoek in.",
      "Soumettez une demande si nécessaire.",
      "Złóż wniosek w razie potrzeby.",
      "Invia una richiesta quando necessario.",
    ],
    "Track progress.": [
      "Verfolgen Sie den Fortschritt.",
      "Volg de voortgang.",
      "Suivez l’avancement.",
      "Śledź postępy.",
      "Monitora l’avanzamento.",
    ],
    "Track the outcome.": [
      "Verfolgen Sie das Ergebnis.",
      "Volg de uitkomst.",
      "Suivez le résultat.",
      "Sprawdź wynik.",
      "Monitora l’esito.",
    ],
    "Verify the result.": [
      "Überprüfen Sie das Ergebnis.",
      "Controleer het resultaat.",
      "Vérifiez le résultat.",
      "Zweryfikuj wynik.",
      "Verifica il risultato.",
    ],
    "What this means": [
      "Was das bedeutet",
      "Wat dit betekent",
      "Ce que cela signifie",
      "Co to oznacza",
      "Cosa significa",
    ],
    "YOUR INHERITANCE NETWORK": [
      "IHR ERBSCHAFTSNETZWERK",
      "UW NALATENSCHAPSNETWERK",
      "VOTRE RÉSEAU DE SUCCESSION",
      "TWOJA SIEĆ DZIEDZICZENIA",
      "LA TUA RETE EREDITARIA",
    ],
    "Your account information, password, and sign-out controls.": [
      "Ihre Kontoinformationen, Ihr Passwort und die Abmeldeoptionen.",
      "Uw accountgegevens, wachtwoord en afmeldopties.",
      "Les informations de votre compte, votre mot de passe et les options de déconnexion.",
      "Informacje o koncie, hasło i opcje wylogowania.",
      "Informazioni dell’account, password e opzioni di disconnessione.",
    ],
    "The information shown is loaded from your account session and permitted records.":
      [
        "Die angezeigten Informationen stammen aus Ihrer Kontositzung und den freigegebenen Datensätzen.",
        "De getoonde informatie wordt geladen uit uw accountsessie en toegestane gegevens.",
        "Les informations affichées proviennent de votre session et des données auxquelles vous êtes autorisé à accéder.",
        "Wyświetlane informacje pochodzą z sesji konta i dozwolonych rekordów.",
        "Le informazioni visualizzate provengono dalla sessione dell’account e dai dati autorizzati.",
      ],
    "Transfer requests in your workspace": [
      "Übertragungsanfragen in Ihrem Arbeitsbereich",
      "Overdrachtsverzoeken in uw werkruimte",
      "Demandes de transfert dans votre espace",
      "Wnioski o przekazanie w Twoim obszarze",
      "Richieste di trasferimento nel tuo spazio",
    ],
    "Submission, review, approval, rejection, and execution tracking.": [
      "Verfolgung von Einreichung, Prüfung, Genehmigung, Ablehnung und Ausführung.",
      "Volg indiening, beoordeling, goedkeuring, afwijzing en uitvoering.",
      "Suivi de la soumission, de l’examen, de l’approbation, du rejet et de l’exécution.",
      "Śledzenie złożenia, weryfikacji, zatwierdzenia, odrzucenia i wykonania.",
      "Monitoraggio di invio, revisione, approvazione, rifiuto ed esecuzione.",
    ],
    "Supporting evidence and its review status.": [
      "Nachweise und deren Prüfstatus.",
      "Ondersteunend bewijs en de beoordelingsstatus.",
      "Pièces justificatives et leur statut d’examen.",
      "Dokumenty potwierdzające i status ich weryfikacji.",
      "Documenti di supporto e relativo stato di revisione.",
    ],
    "This page is connected to your authenticated LEGACY account.": [
      "Diese Seite ist mit Ihrem authentifizierten LEGACY-Konto verbunden.",
      "Deze pagina is gekoppeld aan uw geverifieerde LEGACY-account.",
      "Cette page est liée à votre compte LEGACY authentifié.",
      "Ta strona jest połączona z uwierzytelnionym kontem LEGACY.",
      "Questa pagina è collegata al tuo account LEGACY autenticato.",
    ],
    "Use the Audit Log to review recorded activity related to your assigned work.":
      [
        "Verwenden Sie das Prüfprotokoll, um Aktivitäten zu Ihren zugewiesenen Aufgaben einzusehen.",
        "Gebruik het auditlogboek om vastgelegde activiteiten voor uw toegewezen werk te bekijken.",
        "Utilisez le journal d’audit pour consulter les activités enregistrées liées à vos tâches.",
        "Użyj dziennika audytu, aby przejrzeć działania związane z przypisanymi zadaniami.",
        "Usa il registro di controllo per consultare le attività registrate relative al lavoro assegnato.",
      ],
    "Use the available lawyer review action and add a clear note. Do not mark a request verified without completing the review.":
      [
        "Verwenden Sie die verfügbare anwaltliche Prüfaktion und fügen Sie eine klare Notiz hinzu. Markieren Sie einen Antrag erst nach abgeschlossener Prüfung als verifiziert.",
        "Gebruik de beschikbare beoordelingsactie voor advocaten en voeg een duidelijke notitie toe. Markeer een verzoek pas als geverifieerd nadat de beoordeling is afgerond.",
        "Utilisez l’action de vérification réservée à l’avocat et ajoutez une note claire. Ne marquez pas une demande comme vérifiée avant d’avoir terminé l’examen.",
        "Użyj dostępnej funkcji weryfikacji prawnika i dodaj jasną notatkę. Nie oznaczaj wniosku jako zweryfikowanego przed zakończeniem kontroli.",
        "Usa l’azione di revisione dell’avvocato e aggiungi una nota chiara. Non contrassegnare una richiesta come verificata prima di aver completato la revisione.",
      ],
    "Use the navigation to access the assets, requests, documents, and transfer conditions available to your role.":
      [
        "Verwenden Sie die Navigation, um auf die für Ihre Rolle verfügbaren Vermögenswerte, Anfragen, Dokumente und Übertragungsbedingungen zuzugreifen.",
        "Gebruik de navigatie om toegang te krijgen tot bezittingen, verzoeken, documenten en overdrachtsvoorwaarden die voor uw rol beschikbaar zijn.",
        "Utilisez la navigation pour accéder aux biens, demandes, documents et conditions de transfert disponibles selon votre rôle.",
        "Użyj nawigacji, aby uzyskać dostęp do aktywów, wniosków, dokumentów i warunków przekazania dostępnych dla Twojej roli.",
        "Usa la navigazione per accedere ai beni, alle richieste, ai documenti e alle condizioni di trasferimento disponibili per il tuo ruolo.",
      ],
    "Important: a beneficiary cannot change an owner's transfer rules or execute a transfer unless the system explicitly grants that action.":
      [
        "Wichtig: Ein Begünstigter kann die Übertragungsregeln des Eigentümers nicht ändern oder eine Übertragung ausführen, sofern das System diese Aktion nicht ausdrücklich erlaubt.",
        "Belangrijk: een begunstigde kan de overdrachtsregels van de eigenaar niet wijzigen of een overdracht uitvoeren, tenzij het systeem die actie uitdrukkelijk toestaat.",
        "Important : un bénéficiaire ne peut pas modifier les règles de transfert du propriétaire ni exécuter un transfert, sauf autorisation explicite du système.",
        "Ważne: beneficjent nie może zmieniać zasad przekazania właściciela ani wykonywać transferu, chyba że system wyraźnie przyznaje takie uprawnienie.",
        "Importante: un beneficiario non può modificare le regole di trasferimento del proprietario né eseguire un trasferimento, a meno che il sistema non autorizzi esplicitamente tale azione.",
      ],
    "Important: lawyer verification is one control in the workflow. It does not replace owner authorization or beneficiary approval when those are required.":
      [
        "Wichtig: Die anwaltliche Prüfung ist eine Kontrollstufe im Ablauf. Sie ersetzt weder die Genehmigung des Eigentümers noch die Zustimmung des Begünstigten, sofern diese erforderlich sind.",
        "Belangrijk: verificatie door een advocaat is één controle in het proces. Dit vervangt niet de toestemming van de eigenaar of de goedkeuring van de begunstigde wanneer die vereist zijn.",
        "Important : la vérification par l’avocat est un contrôle du processus. Elle ne remplace ni l’autorisation du propriétaire ni l’approbation du bénéficiaire lorsqu’elles sont requises.",
        "Ważne: weryfikacja prawnika jest jednym z etapów kontroli. Nie zastępuje zgody właściciela ani beneficjenta, jeśli są wymagane.",
        "Importante: la verifica dell’avvocato è un controllo del flusso. Non sostituisce l’autorizzazione del proprietario o l’approvazione del beneficiario quando richieste.",
      ],
    "Required beneficiary approvals and the assigned lawyer's verification are recorded separately.":
      [
        "Erforderliche Zustimmungen der Begünstigten und die Prüfung des zugewiesenen Anwalts werden getrennt erfasst.",
        "Vereiste goedkeuringen van begunstigden en de verificatie door de toegewezen advocaat worden afzonderlijk vastgelegd.",
        "Les approbations requises des bénéficiaires et la vérification de l’avocat désigné sont enregistrées séparément.",
        "Wymagane zgody beneficjentów i weryfikacja przypisanego prawnika są rejestrowane oddzielnie.",
        "Le approvazioni richieste dei beneficiari e la verifica dell’avvocato assegnato vengono registrate separatamente.",
      ],
    "The transfer is executed only when all conditions configured for that asset are met.":
      [
        "Die Übertragung wird erst ausgeführt, wenn alle für diesen Vermögenswert festgelegten Bedingungen erfüllt sind.",
        "De overdracht wordt pas uitgevoerd wanneer aan alle voorwaarden voor dat bezit is voldaan.",
        "Le transfert n’est exécuté que lorsque toutes les conditions définies pour ce bien sont remplies.",
        "Transfer zostanie wykonany dopiero po spełnieniu wszystkich warunków określonych dla danego aktywa.",
        "Il trasferimento viene eseguito solo quando tutte le condizioni configurate per il bene sono soddisfatte.",
      ],
    "Print certificate": [
      "Zertifikat drucken",
      "Certificaat afdrukken",
      "Imprimer le certificat",
      "Drukuj certyfikat",
      "Stampa certificato",
    ],
    "Back to requests": [
      "Zurück zu den Anfragen",
      "Terug naar verzoeken",
      "Retour aux demandes",
      "Wróć do wniosków",
      "Torna alle richieste",
    ],
    "Print certificate": [
      "Zertifikat drucken",
      "Certificaat afdrukken",
      "Imprimer le certificat",
      "Drukuj certyfikat",
      "Stampa certificato",
    ],
    "Back to requests": [
      "Zurück zu den Anfragen",
      "Terug naar verzoeken",
      "Retour aux demandes",
      "Wróć do wniosków",
      "Torna alle richieste",
    ],
    "Integrity fingerprint (SHA-256)": [
      "Integritätsfingerabdruck (SHA-256)",
      "Integriteitsvingerafdruk (SHA-256)",
      "Empreinte d’intégrité (SHA-256)",
      "Odcisk integralności (SHA-256)",
      "Impronta di integrità (SHA-256)",
    ],
    "Ownership Transfer Certificate": [
      "Eigentumsübertragungszertifikat",
      "Certificaat van eigendomsoverdracht",
      "Certificat de transfert de propriété",
      "Certyfikat przeniesienia własności",
      "Certificato di trasferimento della proprietà",
    ],
    "OWNERSHIP TRANSFER CERTIFICATE": [
      "ZERTIFIKAT ZUR EIGENTUMSÜBERTRAGUNG",
      "CERTIFICAAT VAN EIGENDOMSOVERDRACHT",
      "CERTIFICAT DE TRANSFERT DE PROPRIÉTÉ",
      "CERTYFIKAT PRZENIESIENIA WŁASNOŚCI",
      "CERTIFICATO DI TRASFERIMENTO DELLA PROPRIETÀ",
    ],
    "Loading certificate…": [
      "Zertifikat wird geladen…",
      "Certificaat laden…",
      "Chargement du certificat…",
      "Ładowanie certyfikatu…",
      "Caricamento certificato…",
    ],
    "This certificate records the transfer recorded in the LEGACY application. The hash can be used to detect changes to the certificate record; it is not a government-issued title or a substitute for legal registration.":
      [
        "Dieses Zertifikat dokumentiert die in LEGACY erfasste Übertragung. Der Hash kann Änderungen am Zertifikatseintrag erkennen; es handelt sich nicht um einen amtlichen Eigentumstitel und ersetzt keine rechtliche Registrierung.",
        "Dit certificaat legt de overdracht vast die in LEGACY is geregistreerd. De hash kan wijzigingen in het certificaatrecord detecteren; het is geen door de overheid afgegeven eigendomsbewijs en vervangt geen wettelijke registratie.",
        "Ce certificat consigne le transfert enregistré dans LEGACY. Le hachage permet de détecter les modifications du certificat ; il ne constitue pas un titre délivré par l’État et ne remplace pas une inscription légale.",
        "Ten certyfikat dokumentuje transfer zapisany w LEGACY. Skrót pozwala wykryć zmiany w rekordzie certyfikatu; nie jest urzędowym tytułem własności ani zamiennikiem rejestracji prawnej.",
        "Questo certificato registra il trasferimento annotato in LEGACY. L’hash consente di rilevare modifiche al certificato; non è un titolo rilasciato dal governo né sostituisce la registrazione legale.",
      ],
    "SYSTEM CONTROL · ADMINISTRATOR": [
      "SYSTEMSTEUERUNG · ADMINISTRATOR",
      "SYSTEEMBEHEER · BEHEERDER",
      "CONTRÔLE DU SYSTÈME · ADMINISTRATEUR",
      "KONTROLA SYSTEMU · ADMINISTRATOR",
      "CONTROLLO SISTEMA · AMMINISTRATORE",
    ],
    "A separate system-control workspace. You do not act as an owner, beneficiary, or lawyer.":
      [
        "Ein separater Arbeitsbereich zur Systemverwaltung. Sie handeln nicht als Eigentümer, Begünstigter oder Anwalt.",
        "Een aparte werkruimte voor systeembeheer. U handelt niet als eigenaar, begunstigde of advocaat.",
        "Un espace distinct de contrôle du système. Vous n’agissez pas en tant que propriétaire, bénéficiaire ou avocat.",
        "Oddzielny obszar kontroli systemu. Nie działasz jako właściciel, beneficjent ani prawnik.",
        "Uno spazio separato per il controllo del sistema. Non agisci come proprietario, beneficiario o avvocato.",
      ],
    "Latest 100 accounts": [
      "Letzte 100 Konten",
      "Laatste 100 accounts",
      "100 derniers comptes",
      "Ostatnie 100 kont",
      "Ultimi 100 account",
    ],
    "Latest 100 requests": [
      "Letzte 100 Anfragen",
      "Laatste 100 verzoeken",
      "100 dernières demandes",
      "Ostatnie 100 wniosków",
      "Ultime 100 richieste",
    ],
    "Read-only system view": [
      "Schreibgeschützte Systemansicht",
      "Systeemweergave alleen-lezen",
      "Vue système en lecture seule",
      "Widok systemu tylko do odczytu",
      "Vista di sistema in sola lettura",
    ],
    "Recent audit activity": [
      "Letzte Prüfaktivitäten",
      "Recente auditactiviteit",
      "Activité récente du journal",
      "Ostatnia aktywność audytu",
      "Attività recente del registro",
    ],
    "Open full audit log": [
      "Vollständiges Prüfprotokoll öffnen",
      "Volledig auditlogboek openen",
      "Ouvrir le journal d’audit complet",
      "Otwórz pełny dziennik audytu",
      "Apri registro di controllo completo",
    ],
    "A chronological record of actions across the entire LEGACY platform.": [
      "Eine chronologische Aufzeichnung der Aktionen auf der gesamten LEGACY-Plattform.",
      "Een chronologisch overzicht van acties op het hele LEGACY-platform.",
      "Un historique chronologique des actions sur toute la plateforme LEGACY.",
      "Chronologiczny zapis działań na całej platformie LEGACY.",
      "Un registro cronologico delle azioni sull’intera piattaforma LEGACY.",
    ],
    "Keep a structured record of documents connected to your digital and physical assets.":
      [
        "Führen Sie strukturierte Aufzeichnungen zu Dokumenten, die mit Ihren digitalen und physischen Vermögenswerten verbunden sind.",
        "Houd een gestructureerd overzicht bij van documenten die verband houden met uw digitale en fysieke bezittingen.",
        "Conservez un registre structuré des documents liés à vos actifs numériques et physiques.",
        "Prowadź uporządkowany rejestr dokumentów powiązanych z aktywami cyfrowymi i fizycznymi.",
        "Conserva un registro strutturato dei documenti collegati ai tuoi beni digitali e fisici.",
      ],
    "Save its details and, if available, a secure reference link.": [
      "Speichern Sie die Angaben und, falls vorhanden, einen sicheren Referenzlink.",
      "Sla de gegevens op en, indien beschikbaar, een beveiligde referentielink.",
      "Enregistrez ses informations et, si disponible, un lien de référence sécurisé.",
      "Zapisz szczegóły i, jeśli jest dostępny, bezpieczny odnośnik.",
      "Salva i dettagli e, se disponibile, un collegamento di riferimento sicuro.",
    ],
    "Upload file (PDF, JPG or PNG; maximum 5 MB)": [
      "Datei hochladen (PDF, JPG oder PNG; maximal 5 MB)",
      "Bestand uploaden (PDF, JPG of PNG; maximaal 5 MB)",
      "Téléverser un fichier (PDF, JPG ou PNG ; 5 Mo maximum)",
      "Prześlij plik (PDF, JPG lub PNG; maksymalnie 5 MB)",
      "Carica file (PDF, JPG o PNG; massimo 5 MB)",
    ],
    "External document link (optional, metadata records only)": [
      "Externer Dokumentlink (optional, nur Metadateneintrag)",
      "Externe documentlink (optioneel, alleen metadatagegevens)",
      "Lien externe vers le document (facultatif, métadonnées uniquement)",
      "Zewnętrzny link do dokumentu (opcjonalnie, tylko metadane)",
      "Link esterno al documento (facoltativo, solo metadati)",
    ],
    "Save / Upload Document": [
      "Dokument speichern / hochladen",
      "Document opslaan / uploaden",
      "Enregistrer / téléverser le document",
      "Zapisz / prześlij dokument",
      "Salva / carica documento",
    ],
    "Each asset has its own conditions. A transfer can proceed only after every required condition is satisfied.":
      [
        "Jeder Vermögenswert hat eigene Bedingungen. Eine Übertragung kann erst erfolgen, wenn alle erforderlichen Bedingungen erfüllt sind.",
        "Elke bezitting heeft eigen voorwaarden. Een overdracht kan pas doorgaan als aan alle vereiste voorwaarden is voldaan.",
        "Chaque actif a ses propres conditions. Le transfert ne peut avoir lieu que lorsque toutes les conditions requises sont remplies.",
        "Każde aktywo ma własne warunki. Transfer może nastąpić dopiero po spełnieniu wszystkich wymaganych warunków.",
        "Ogni bene ha condizioni specifiche. Il trasferimento può procedere solo dopo aver soddisfatto tutte le condizioni richieste.",
      ],
    "An eligible beneficiary requests the assigned share of an asset.": [
      "Ein berechtigter Begünstigter beantragt den zugewiesenen Anteil eines Vermögenswerts.",
      "Een bevoegde begunstigde vraagt het toegewezen aandeel van een bezitting aan.",
      "Un bénéficiaire admissible demande la part attribuée d’un actif.",
      "Uprawniony beneficjent składa wniosek o przydzielony udział w aktywie.",
      "Un beneficiario idoneo richiede la quota assegnata di un bene.",
    ],
    "The owner reviews the request and moves it into the review workflow.": [
      "Der Eigentümer prüft die Anfrage und leitet sie in den Prüfprozess weiter.",
      "De eigenaar beoordeelt het verzoek en zet het door naar de beoordelingsworkflow.",
      "Le propriétaire examine la demande et la fait passer dans le processus de vérification.",
      "Właściciel rozpatruje wniosek i przekazuje go do dalszej weryfikacji.",
      "Il proprietario esamina la richiesta e la inoltra al flusso di revisione.",
    ],
    "Required beneficiary approvals and the assigned lawyer's verification are recorded separately.":
      [
        "Erforderliche Genehmigungen der Begünstigten und die Prüfung des zugewiesenen Anwalts werden getrennt erfasst.",
        "Vereiste goedkeuringen van begunstigden en de verificatie door de toegewezen advocaat worden afzonderlijk vastgelegd.",
        "Les approbations requises des bénéficiaires et la vérification de l’avocat désigné sont enregistrées séparément.",
        "Wymagane zgody beneficjentów i weryfikacja przypisanego prawnika są rejestrowane oddzielnie.",
        "Le approvazioni richieste dei beneficiari e la verifica dell’avvocato assegnato vengono registrate separatamente.",
      ],
    "Required documents must be reviewed and any configured cooling-off period must finish.":
      [
        "Erforderliche Dokumente müssen geprüft werden und jede festgelegte Wartefrist muss ablaufen.",
        "Vereiste documenten moeten worden beoordeeld en een ingestelde bedenktijd moet zijn verstreken.",
        "Les documents requis doivent être examinés et tout délai de réflexion configuré doit être écoulé.",
        "Wymagane dokumenty muszą zostać sprawdzone, a ustawiony okres karencji musi upłynąć.",
        "I documenti richiesti devono essere esaminati e deve terminare l’eventuale periodo di attesa configurato.",
      ],
    "The transfer is executed only when all conditions configured for that asset are met.":
      [
        "Die Übertragung wird erst ausgeführt, wenn alle für diesen Vermögenswert festgelegten Bedingungen erfüllt sind.",
        "De overdracht wordt pas uitgevoerd wanneer aan alle ingestelde voorwaarden voor die bezitting is voldaan.",
        "Le transfert n’est exécuté que lorsque toutes les conditions définies pour cet actif sont remplies.",
        "Transfer jest wykonywany dopiero po spełnieniu wszystkich warunków skonfigurowanych dla danego aktywa.",
        "Il trasferimento viene eseguito solo quando tutte le condizioni configurate per quel bene sono soddisfatte.",
      ],
    "A rule describes the conditions for a transfer. It does not itself transfer ownership or give anyone permission to bypass the request workflow.":
      [
        "Eine Regel beschreibt die Bedingungen einer Übertragung. Sie überträgt nicht selbst das Eigentum und erlaubt niemandem, den Anfrageprozess zu umgehen.",
        "Een regel beschrijft de voorwaarden voor een overdracht. De regel draagt zelf geen eigendom over en geeft niemand toestemming om de verzoekprocedure over te slaan.",
        "Une règle décrit les conditions d’un transfert. Elle ne transfère pas elle-même la propriété et n’autorise personne à contourner le processus de demande.",
        "Reguła opisuje warunki transferu. Sama nie przenosi własności ani nie pozwala nikomu ominąć procedury wnioskowania.",
        "Una regola descrive le condizioni di un trasferimento. Non trasferisce di per sé la proprietà né autorizza nessuno ad aggirare la procedura di richiesta.",
      ],
    "Owners can edit these settings. Beneficiaries and lawyers can only view them.":
      [
        "Eigentümer können diese Einstellungen bearbeiten. Begünstigte und Anwälte können sie nur ansehen.",
        "Eigenaren kunnen deze instellingen bewerken. Begunstigden en advocaten kunnen ze alleen bekijken.",
        "Les propriétaires peuvent modifier ces paramètres. Les bénéficiaires et les avocats peuvent uniquement les consulter.",
        "Właściciele mogą edytować te ustawienia. Beneficjenci i prawnicy mogą je tylko wyświetlać.",
        "I proprietari possono modificare queste impostazioni. Beneficiari e avvocati possono solo visualizzarle.",
      ],
    "The beneficiary decision must be recorded before execution.": [
      "Die Entscheidung des Begünstigten muss vor der Ausführung erfasst werden.",
      "De beslissing van de begunstigde moet vóór uitvoering worden vastgelegd.",
      "La décision du bénéficiaire doit être enregistrée avant l’exécution.",
      "Decyzja beneficjenta musi zostać zapisana przed wykonaniem transferu.",
      "La decisione del beneficiario deve essere registrata prima dell’esecuzione.",
    ],
    "Each eligible co-beneficiary gives an independent decision. The requester cannot approve their own request.":
      [
        "Jeder berechtigte Mitbegünstigte trifft eine unabhängige Entscheidung. Der Antragsteller kann die eigene Anfrage nicht genehmigen.",
        "Elke bevoegde medebegunstigde neemt een onafhankelijke beslissing. De aanvrager kan het eigen verzoek niet goedkeuren.",
        "Chaque co-bénéficiaire admissible prend une décision indépendante. Le demandeur ne peut pas approuver sa propre demande.",
        "Każdy uprawniony współbeneficjent podejmuje niezależną decyzję. Wnioskodawca nie może zatwierdzić własnego wniosku.",
        "Ogni co-beneficiario idoneo prende una decisione indipendente. Il richiedente non può approvare la propria richiesta.",
      ],
    "The lawyer independently reviews the request and required evidence.": [
      "Der Anwalt prüft die Anfrage und die erforderlichen Nachweise unabhängig.",
      "De advocaat beoordeelt het verzoek en het vereiste bewijs onafhankelijk.",
      "L’avocat examine indépendamment la demande et les justificatifs requis.",
      "Prawnik niezależnie sprawdza wniosek i wymagane dowody.",
      "L’avvocato esamina in modo indipendente la richiesta e le prove necessarie.",
    ],
    "An administrator must authorize the final execution after the other checks pass.":
      [
        "Ein Administrator muss die endgültige Ausführung genehmigen, nachdem die anderen Prüfungen bestanden wurden.",
        "Een beheerder moet de definitieve uitvoering goedkeuren nadat de overige controles zijn geslaagd.",
        "Un administrateur doit autoriser l’exécution finale après validation des autres contrôles.",
        "Administrator musi zatwierdzić ostateczne wykonanie po przejściu pozostałych kontroli.",
        "Un amministratore deve autorizzare l’esecuzione finale dopo il superamento degli altri controlli.",
      ],
    "A death certificate must be attached and verified when this condition applies.":
      [
        "Wenn diese Bedingung gilt, muss eine Sterbeurkunde beigefügt und überprüft werden.",
        "Wanneer deze voorwaarde van toepassing is, moet een overlijdensakte worden toegevoegd en gecontroleerd.",
        "Lorsque cette condition s’applique, un acte de décès doit être joint et vérifié.",
        "Jeśli ten warunek ma zastosowanie, należy dołączyć i zweryfikować akt zgonu.",
        "Quando questa condizione si applica, è necessario allegare e verificare un certificato di morte.",
      ],
    "An identity document must be attached and verified.": [
      "Ein Identitätsdokument muss beigefügt und überprüft werden.",
      "Een identiteitsbewijs moet worden toegevoegd en gecontroleerd.",
      "Une pièce d’identité doit être jointe et vérifiée.",
      "Należy dołączyć i zweryfikować dokument tożsamości.",
      "È necessario allegare e verificare un documento d’identità.",
    ],
    "A transfer cannot be executed until this number of days has passed after the required approval stage.":
      [
        "Eine Übertragung kann erst ausgeführt werden, wenn diese Anzahl von Tagen nach der erforderlichen Genehmigungsphase vergangen ist.",
        "Een overdracht kan pas worden uitgevoerd nadat dit aantal dagen na de vereiste goedkeuringsfase is verstreken.",
        "Un transfert ne peut être exécuté qu’après l’écoulement de ce nombre de jours suivant l’étape d’approbation requise.",
        "Transfer można wykonać dopiero po upływie wskazanej liczby dni od wymaganego etapu zatwierdzenia.",
        "Un trasferimento può essere eseguito solo dopo che è trascorso questo numero di giorni dalla fase di approvazione richiesta.",
      ],
    "Select an asset to see its transfer conditions.": [
      "Wählen Sie einen Vermögenswert aus, um seine Übertragungsbedingungen anzuzeigen.",
      "Selecteer een bezitting om de overdrachtsvoorwaarden te bekijken.",
      "Sélectionnez un actif pour afficher ses conditions de transfert.",
      "Wybierz aktywo, aby zobaczyć warunki jego przekazania.",
      "Seleziona un bene per visualizzarne le condizioni di trasferimento.",
    ],
    "Create an invitation for a lawyer who should review requests for your assets.":
      [
        "Erstellen Sie eine Einladung für einen Anwalt, der Anfragen zu Ihren Vermögenswerten prüfen soll.",
        "Maak een uitnodiging voor een advocaat die verzoeken over uw bezittingen moet beoordelen.",
        "Créez une invitation pour un avocat chargé d’examiner les demandes concernant vos actifs.",
        "Utwórz zaproszenie dla prawnika, który będzie rozpatrywać wnioski dotyczące Twoich aktywów.",
        "Crea un invito per un avvocato che dovrà esaminare le richieste relative ai tuoi beni.",
      ],
    "Follow the steps for your role. Your permissions determine which actions are available.":
      [
        "Folgen Sie den Schritten für Ihre Rolle. Ihre Berechtigungen bestimmen, welche Aktionen verfügbar sind.",
        "Volg de stappen voor uw rol. Uw machtigingen bepalen welke acties beschikbaar zijn.",
        "Suivez les étapes correspondant à votre rôle. Vos autorisations déterminent les actions disponibles.",
        "Postępuj zgodnie z instrukcjami dla swojej roli. Uprawnienia określają dostępne działania.",
        "Segui i passaggi previsti per il tuo ruolo. Le autorizzazioni determinano le azioni disponibili.",
      ],
    "You create the estate record and control the transfer conditions.": [
      "Sie erstellen den Nachlasseintrag und kontrollieren die Übertragungsbedingungen.",
      "U maakt het nalatenschapsrecord aan en beheert de overdrachtsvoorwaarden.",
      "Vous créez le dossier patrimonial et contrôlez les conditions de transfert.",
      "Tworzysz rejestr majątku i kontrolujesz warunki przekazania.",
      "Crei il registro patrimoniale e controlli le condizioni di trasferimento.",
    ],
    "Your access is limited to assets and records shared with your account.": [
      "Ihr Zugriff ist auf Vermögenswerte und Einträge beschränkt, die mit Ihrem Konto geteilt wurden.",
      "Uw toegang is beperkt tot bezittingen en gegevens die met uw account zijn gedeeld.",
      "Votre accès est limité aux actifs et aux dossiers partagés avec votre compte.",
      "Dostęp jest ograniczony do aktywów i danych udostępnionych Twojemu kontu.",
      "L’accesso è limitato ai beni e ai record condivisi con il tuo account.",
    ],
    "Your workspace supports legal review of assigned assets and requests; it does not make you the asset owner.":
      [
        "Ihr Arbeitsbereich unterstützt die rechtliche Prüfung zugewiesener Vermögenswerte und Anfragen; Sie werden dadurch nicht zum Eigentümer.",
        "Uw werkruimte ondersteunt juridische beoordeling van toegewezen bezittingen en verzoeken; u wordt daardoor niet de eigenaar.",
        "Votre espace permet l’examen juridique des actifs et demandes attribués ; il ne fait pas de vous le propriétaire des actifs.",
        "Twój obszar umożliwia prawną weryfikację przypisanych aktywów i wniosków; nie czyni Cię ich właścicielem.",
        "La tua area consente la revisione legale dei beni e delle richieste assegnati; non ti rende proprietario dei beni.",
      ],
    "Important: creating a rule does not itself transfer ownership. The transfer workflow and its required approvals must be completed.":
      [
        "Wichtig: Das Erstellen einer Regel überträgt nicht automatisch das Eigentum. Der Übertragungsprozess und alle erforderlichen Genehmigungen müssen abgeschlossen werden.",
        "Belangrijk: het aanmaken van een regel draagt niet automatisch eigendom over. De overdrachtsprocedure en alle vereiste goedkeuringen moeten worden voltooid.",
        "Important : créer une règle ne transfère pas la propriété. Le processus de transfert et les approbations requises doivent être terminés.",
        "Ważne: utworzenie reguły samo w sobie nie przenosi własności. Należy zakończyć procedurę przekazania i uzyskać wymagane zgody.",
        "Importante: creare una regola non trasferisce automaticamente la proprietà. Il flusso di trasferimento e le approvazioni richieste devono essere completati.",
      ],
  };

  // متن‌های پرتکرار صفحه‌های کاری برای فارسی، عربی و اسپانیایی هم در این بخش تکمیل شده‌اند.
  // Fourth dictionary: English text -> [Persian, Arabic, Spanish] (3 items).
  const legacyThreePhrases = {
    Invitation: ["دعوت‌نامه", "دعوة", "Invitación"],
    "Awaiting activation": [
      "در انتظار فعال‌سازی",
      "بانتظار التفعيل",
      "Pendiente de activación",
    ],
    Activated: ["فعال‌شده", "مفعّل", "Activado"],
    "Invitation expired": [
      "دعوت‌نامه منقضی شده",
      "انتهت صلاحية الدعوة",
      "Invitación caducada",
    ],
    "Reissue token": [
      "صدور دوباره توکن",
      "إعادة إصدار الرمز",
      "Volver a emitir el token",
    ],
    "Choose a supported document type.": [
      "یک نوع سند معتبر انتخاب کنید.",
      "اختر نوع مستند مدعومًا.",
      "Elige un tipo de documento compatible.",
    ],
    "Invalid beneficiary ID.": [
      "شناسه وارث نامعتبر است.",
      "معرّف المستفيد غير صالح.",
      "El identificador del beneficiario no es válido.",
    ],
    "Pending beneficiary invitation not found.": [
      "دعوت‌نامه در انتظار وارث پیدا نشد.",
      "لم يتم العثور على دعوة المستفيد المعلقة.",
      "No se encontró la invitación pendiente del beneficiario.",
    ],
    "A new activation token has been created. Share it securely with the beneficiary.":
      [
        "توکن فعال‌سازی جدیدی ایجاد شد. آن را به‌صورت امن با وارث به اشتراک بگذارید.",
        "تم إنشاء رمز تفعيل جديد. شاركه بأمان مع المستفيد.",
        "Se ha creado un nuevo token de activación. Compártelo de forma segura con el beneficiario.",
      ],
    "This asset requires lawyer verification, but no lawyer is assigned. Ask the owner to assign a lawyer before submitting a request.":
      [
        "این دارایی به تأیید وکیل نیاز دارد، اما وکیلی به آن اختصاص داده نشده است. پیش از ثبت درخواست، از مالک بخواهید وکیلی تعیین کند.",
        "يتطلب هذا الأصل تحققًا من محامٍ، ولكن لم يتم تعيين محامٍ. اطلب من المالك تعيين محامٍ قبل تقديم الطلب.",
        "Este activo requiere la verificación de un abogado, pero no hay ninguno asignado. Pide al propietario que asigne uno antes de enviar la solicitud.",
      ],
    "Administrator approval is required before this transfer can be executed.":
      [
        "پیش از اجرای این انتقال، تأیید مدیر سامانه لازم است.",
        "يلزم الحصول على موافقة المسؤول قبل تنفيذ هذا النقل.",
        "Se requiere la aprobación del administrador antes de ejecutar esta transferencia.",
      ],
    "Your session is no longer valid. Please log in again.": [
      "نشست شما دیگر معتبر نیست. لطفاً دوباره وارد شوید.",
      "لم تعد جلستك صالحة. يرجى تسجيل الدخول مرة أخرى.",
      "Tu sesión ya no es válida. Vuelve a iniciar sesión.",
    ],
    "Password changed, but the current session could not be renewed. Please log in again.":
      [
        "رمز عبور تغییر کرد، اما نشست فعلی تمدید نشد. لطفاً دوباره وارد شوید.",
        "تم تغيير كلمة المرور، ولكن تعذر تجديد الجلسة الحالية. يرجى تسجيل الدخول مرة أخرى.",
        "La contraseña cambió, pero no se pudo renovar la sesión actual. Vuelve a iniciar sesión.",
      ],
    "Password changed, but the current session could not be saved. Please log in again.":
      [
        "رمز عبور تغییر کرد، اما نشست فعلی ذخیره نشد. لطفاً دوباره وارد شوید.",
        "تم تغيير كلمة المرور، ولكن تعذر حفظ الجلسة الحالية. يرجى تسجيل الدخول مرة أخرى.",
        "La contraseña cambió, pero no se pudo guardar la sesión actual. Vuelve a iniciar sesión.",
      ],
    "Asset not found or not assigned to your account.": [
      "دارایی پیدا نشد یا به حساب شما تخصیص داده نشده است.",
      "الأصل غير موجود أو غير مخصص لحسابك.",
      "El activo no existe o no está asignado a tu cuenta.",
    ],
    "You do not have permission to view this allocation.": [
      "شما مجاز به مشاهده این توزیع سهم نیستید.",
      "ليس لديك إذن لعرض هذا التوزيع.",
      "No tienes permiso para ver esta distribución.",
    ],
    "Beneficiary distribution": [
      "توزیع سهم وارثان",
      "توزيع حصص المستفيدين",
      "Distribución de beneficiarios",
    ],
    "Asset value": ["ارزش دارایی", "قيمة الأصل", "Valor del activo"],
    Beneficiary: ["وارث", "المستفيد", "Beneficiario"],
    "Share percentage": [
      "درصد سهم",
      "نسبة الحصة",
      "Porcentaje de participación",
    ],
    "Estimated share value": [
      "ارزش تخمینی سهم",
      "القيمة التقديرية للحصة",
      "Valor estimado de la participación",
    ],
    Transferred: ["انتقال\u200cیافته", "تم نقله", "Transferido"],
    "No beneficiaries are assigned to this asset.": [
      "هیچ وارثی به این دارایی تخصیص داده نشده است.",
      "لم يتم تعيين أي مستفيد لهذا الأصل.",
      "No hay beneficiarios asignados a este activo.",
    ],
    "Could not load beneficiary distribution.": [
      "بارگذاری توزیع سهم وارثان ممکن نشد.",
      "تعذر تحميل توزيع حصص المستفيدين.",
      "No se pudo cargar la distribución de beneficiarios.",
    ],
    "Unnamed asset": ["دارایی بدون نام", "أصل بلا اسم", "Activo sin nombre"],
    "Unnamed beneficiary": [
      "وارث بدون نام",
      "مستفيد بلا اسم",
      "Beneficiario sin nombre",
    ],
    "Your Assigned Assets": [
      "دارایی\u200cهای تخصیص\u200cیافته به شما",
      "الأصول المخصصة لك",
      "Tus activos asignados",
    ],
    "This share cannot be changed while the beneficiary has an active transfer request.":
      [
        "تا زمانی که وارث درخواست انتقال فعالی دارد، نمی\u200cتوان این سهم را تغییر داد.",
        "لا يمكن تغيير هذه الحصة ما دام لدى المستفيد طلب نقل نشط.",
        "Esta participación no se puede cambiar mientras el beneficiario tenga una solicitud de transferencia activa.",
      ],
    "ADMIN ROLE GRANTED": [
      "اعطای نقش مدیر سامانه",
      "منح دور مسؤول النظام",
      "ROL DE ADMINISTRADOR CONCEDIDO",
    ],
    "ADMIN ROLE RESTORED": [
      "بازیابی نقش مدیر سامانه",
      "استعادة دور مسؤول النظام",
      "ROL DE ADMINISTRADOR RESTAURADO",
    ],
    "BENEFICIARY SHARE UPDATED": [
      "به\u200cروزرسانی سهم وارث",
      "تم تحديث حصة المستفيد",
      "PARTICIPACIÓN ACTUALIZADA",
    ],
    "BENEFICIARY CREATED": [
      "ایجاد وارث",
      "إنشاء مستفيد",
      "BENEFICIARIO CREADO",
    ],
    "ACCOUNT ACTIVATED": [
      "فعال\u200cسازی حساب",
      "تفعيل الحساب",
      "CUENTA ACTIVADA",
    ],
    "LAWYER INVITED": ["دعوت از وکیل", "دعوة محامٍ", "ABOGADO INVITADO"],
    "LAWYER ACCOUNT ACTIVATED": [
      "فعال\u200cسازی حساب وکیل",
      "تفعيل حساب المحامي",
      "CUENTA DE ABOGADO ACTIVADA",
    ],
    "LAWYER ASSIGNED": ["تخصیص وکیل", "تعيين محامٍ", "ABOGADO ASIGNADO"],
    "LAWYER REMOVED": ["حذف وکیل", "إزالة المحامي", "ABOGADO ELIMINADO"],
    "REQUEST CREATED": ["ایجاد درخواست", "إنشاء طلب", "SOLICITUD CREADA"],
    "REQUEST REVIEWED": ["بررسی درخواست", "مراجعة الطلب", "SOLICITUD REVISADA"],
    "REQUEST LAWYER VERIFIED": [
      "تأیید وکیل برای درخواست",
      "تحقق المحامي من الطلب",
      "SOLICITUD VERIFICADA POR ABOGADO",
    ],
    "REQUEST ADMIN APPROVED": [
      "تأیید مدیر برای درخواست",
      "موافقة المسؤول على الطلب",
      "SOLICITUD APROBADA POR ADMINISTRADOR",
    ],
    "OWNERSHIP TRANSFER EXECUTED": [
      "اجرای انتقال مالکیت",
      "تنفيذ نقل الملكية",
      "TRANSFERENCIA DE PROPIEDAD EJECUTADA",
    ],
    "DOCUMENT UPLOADED": ["بارگذاری سند", "تحميل مستند", "DOCUMENTO SUBIDO"],
    "DOCUMENT ADDED": ["افزودن سند", "إضافة مستند", "DOCUMENTO AÑADIDO"],
    "DOCUMENT REVIEWED": ["بررسی سند", "مراجعة المستند", "DOCUMENTO REVISADO"],
    "DOCUMENT DELETED": [
      "حذف سابقه سند",
      "حذف سجل المستند",
      "REGISTRO DE DOCUMENTO ELIMINADO",
    ],
    "TRANSFER RULES UPDATED": [
      "به\u200cروزرسانی قوانین انتقال",
      "تحديث قواعد النقل",
      "REGLAS DE TRANSFERENCIA ACTUALIZADAS",
    ],
    "BENEFICIARY APPROVED": [
      "تأیید وارث",
      "موافقة المستفيد",
      "BENEFICIARIO APROBÓ",
    ],
    "BENEFICIARY REJECTED": ["رد وارث", "رفض المستفيد", "BENEFICIARIO RECHAZÓ"],
    "Administrator boundaries": [
      "حدود دسترسی مدیر",
      "حدود صلاحيات المسؤول",
      "Límites del administrador",
    ],
    "Loading system health…": [
      "در حال بارگذاری وضعیت سامانه…",
      "جارٍ تحميل حالة النظام…",
      "Cargando el estado del sistema…",
    ],
    "No activity data available.": [
      "اطلاعاتی از فعالیت در دسترس نیست.",
      "لا تتوفر بيانات عن النشاط.",
      "No hay datos de actividad disponibles.",
    ],
    "Beneficiary assignment not found.": [
      "تخصیص وارث پیدا نشد.",
      "لم يتم العثور على تخصيص المستفيد.",
      "No se encontró la asignación del beneficiario.",
    ],
    "The allocation cannot be reduced below the share already transferred.": [
      "سهم تخصیص\u200cیافته را نمی\u200cتوان کمتر از مقداری کرد که قبلاً منتقل شده است.",
      "لا يمكن خفض الحصة إلى أقل من الجزء الذي تم تحويله بالفعل.",
      "La asignación no puede reducirse por debajo de la parte ya transferida.",
    ],
    "Beneficiary share updated successfully.": [
      "سهم وارث با موفقیت به\u200cروزرسانی شد.",
      "تم تحديث حصة المستفيد بنجاح.",
      "La participación del beneficiario se actualizó correctamente.",
    ],
    "Could not update beneficiary share.": [
      "به\u200cروزرسانی سهم وارث ممکن نشد.",
      "تعذر تحديث حصة المستفيد.",
      "No se pudo actualizar la participación del beneficiario.",
    ],
    "Admin Guide": ["راهنمای مدیر", "دليل المسؤول", "Guía del administrador"],
    "System Health": ["سلامت سامانه", "سلامة النظام", "Estado del sistema"],
    "ADMINISTRATOR HANDBOOK": [
      "راهنمای مدیر سامانه",
      "دليل مسؤول النظام",
      "MANUAL DEL ADMINISTRADOR",
    ],
    "How to monitor the platform safely and understand each administrator workspace.":
      [
        "چگونه سامانه را به\u200cصورت ایمن پایش کنید و با بخش\u200cهای مدیریتی آشنا شوید.",
        "كيفية مراقبة المنصة بأمان وفهم أقسام مسؤول النظام.",
        "Cómo supervisar la plataforma de forma segura y comprender cada área de administración.",
      ],
    "This guide is for administrator accounts only.": [
      "این راهنما فقط برای حساب\u200cهای مدیر سامانه است.",
      "هذا الدليل مخصص لحسابات مسؤول النظام فقط.",
      "Esta guía es solo para cuentas de administrador.",
    ],
    "System Overview": [
      "نمای کلی سامانه",
      "نظرة عامة على النظام",
      "Resumen del sistema",
    ],
    "Review platform-wide counts for users, owners, beneficiaries, lawyers, registered assets, requests awaiting action, and completed transfers. The tables show read-only operational records; they do not grant access to change an owner's estate.":
      [
        "تعداد کاربران، مالکان، وارثان، وکلا، دارایی\u200cهای ثبت\u200cشده، درخواست\u200cهای در انتظار اقدام و انتقال\u200cهای تکمیل\u200cشده را در سطح سامانه بررسی کنید. جدول\u200cها فقط سوابق عملیاتی را نمایش می\u200cدهند و اجازه تغییر دارایی\u200cهای مالک را نمی\u200cدهند.",
        "راجع أعداد المستخدمين والمالكين والمستفيدين والمحامين والأصول المسجلة والطلبات التي تنتظر إجراءً والتحويلات المكتملة على مستوى المنصة. تعرض الجداول سجلات تشغيلية للقراءة فقط ولا تمنح صلاحية تغيير تركة المالك.",
        "Consulta los totales de usuarios, propietarios, beneficiarios, abogados, activos registrados, solicitudes pendientes y transferencias completadas. Las tablas son de solo lectura y no permiten modificar el patrimonio de un propietario.",
      ],
    "Run the read-only database integrity and foreign-key checks. A healthy result means SQLite reports an intact database and no foreign-key violations were found. This check is not a security audit, backup, or disaster-recovery test.":
      [
        "بررسی\u200cهای فقط\u200cخواندنی یکپارچگی پایگاه داده و کلیدهای خارجی را اجرا کنید. نتیجه سالم یعنی SQLite پایگاه داده را بدون نقص گزارش کرده و تخلفی در کلیدهای خارجی نیافته است. این بررسی جایگزین ممیزی امنیتی، پشتیبان\u200cگیری یا آزمون بازیابی بحران نیست.",
        "شغّل فحوصات سلامة قاعدة البيانات والمفاتيح الخارجية للقراءة فقط. تعني النتيجة السليمة أن SQLite وجد قاعدة البيانات سليمة ولم يعثر على مخالفات للمفاتيح الخارجية. لا يُعد هذا الفحص تدقيقًا أمنيًا أو نسخة احتياطية أو اختبارًا للتعافي من الكوارث.",
        "Ejecuta comprobaciones de solo lectura de integridad de la base de datos y claves externas. Un resultado correcto significa que SQLite detecta una base íntegra y ninguna infracción de claves externas. No sustituye una auditoría de seguridad, una copia de seguridad ni una prueba de recuperación.",
      ],
    "Use the audit log to review who performed recorded actions, what action was recorded, the details, and when it happened. Preserve the original event context when investigating an issue. Email addresses, record IDs, certificate numbers, and hashes remain identifiers.":
      [
        "از گزارش رویدادها برای بررسی انجام\u200cدهنده، نوع اقدام، جزئیات و زمان هر رویداد استفاده کنید. هنگام بررسی مشکل، زمینه اصلی رویداد را حفظ کنید. نشانی\u200cهای ایمیل، شناسه سوابق، شماره گواهی\u200cها و هش\u200cها شناسه باقی می\u200cمانند.",
        "استخدم سجل التدقيق لمعرفة من نفّذ الإجراء المسجل وما الإجراء وتفاصيله ووقت حدوثه. حافظ على سياق الحدث الأصلي عند التحقيق في مشكلة. تظل عناوين البريد ومعرّفات السجلات وأرقام الشهادات وقيم التجزئة معرّفات كما هي.",
        "Usa el registro de auditoría para revisar quién realizó cada acción, qué se registró, sus detalles y cuándo ocurrió. Conserva el contexto original al investigar un problema. Las direcciones de correo, los ID, los números de certificado y los hashes siguen siendo identificadores.",
      ],
    "Review your administrator account details and update the profile fields provided by the application. Keep your sign-in credentials private and sign out on shared devices.":
      [
        "اطلاعات حساب مدیر خود را بررسی و فیلدهای قابل ویرایش را به\u200cروزرسانی کنید. اطلاعات ورود را محرمانه نگه دارید و در دستگاه\u200cهای مشترک از حساب خارج شوید.",
        "راجع بيانات حساب المسؤول وحدّث حقول الملف الشخصي التي يتيحها التطبيق. حافظ على سرية بيانات الدخول وسجّل الخروج من الأجهزة المشتركة.",
        "Revisa los datos de tu cuenta de administrador y actualiza los campos disponibles. Mantén privadas tus credenciales y cierra sesión en dispositivos compartidos.",
      ],
    "Administrator access is separate from Owner, Beneficiary, and Lawyer access. In this prototype, administrators monitor system records; they do not create assets, change beneficiary shares, approve on behalf of beneficiaries, or execute ownership transfers unless a specific workflow explicitly requests administrator approval.":
      [
        "دسترسی مدیر از دسترسی مالک، وارث و وکیل جداست. در این نمونه، مدیر سوابق سامانه را پایش می\u200cکند؛ دارایی ایجاد نمی\u200cکند، سهم وارثان را تغییر نمی\u200cدهد، به\u200cجای وارثان تأیید نمی\u200cکند و انتقال مالکیت را اجرا نمی\u200cکند؛ مگر آنکه یک فرایند مشخص صریحاً تأیید مدیر را لازم بداند.",
        "صلاحيات المسؤول منفصلة عن صلاحيات المالك والمستفيد والمحامي. في هذا النموذج، يراقب المسؤول سجلات النظام؛ ولا ينشئ الأصول أو يغيّر حصص المستفيدين أو يوافق نيابة عنهم أو ينفّذ نقل الملكية إلا إذا طلب سير عمل محدد موافقة المسؤول صراحةً.",
        "El acceso de administrador es independiente del de propietario, beneficiario y abogado. En este prototipo, el administrador supervisa los registros: no crea activos, cambia participaciones, aprueba en nombre de beneficiarios ni ejecuta transferencias, salvo que un flujo solicite expresamente su aprobación.",
      ],
    "READ-ONLY DIAGNOSTICS": [
      "عیب\u200cیابی فقط\u200cخواندنی",
      "تشخيصات للقراءة فقط",
      "DIAGNÓSTICO DE SOLO LECTURA",
    ],
    "Basic application and database checks. These checks do not replace backups or a full security review.":
      [
        "بررسی\u200cهای پایه برنامه و پایگاه داده. این بررسی\u200cها جایگزین پشتیبان\u200cگیری یا ارزیابی کامل امنیتی نیستند.",
        "فحوصات أساسية للتطبيق وقاعدة البيانات. لا تحل هذه الفحوصات محل النسخ الاحتياطية أو المراجعة الأمنية الكاملة.",
        "Comprobaciones básicas de la aplicación y la base de datos. No sustituyen las copias de seguridad ni una revisión de seguridad completa.",
      ],
    "Overall status": ["وضعیت کلی", "الحالة العامة", "Estado general"],
    "Database integrity": [
      "یکپارچگی پایگاه داده",
      "سلامة قاعدة البيانات",
      "Integridad de la base de datos",
    ],
    "Foreign-key violations": [
      "تخلف\u200cهای کلید خارجی",
      "مخالفات المفاتيح الخارجية",
      "Infracciones de claves externas",
    ],
    "Invitation services": [
      "سرویس\u200cهای دعوت\u200cنامه",
      "خدمات الدعوات",
      "Servicios de invitación",
    ],
    "Latest recorded activity": [
      "آخرین فعالیت ثبت\u200cشده",
      "أحدث نشاط مسجل",
      "Última actividad registrada",
    ],
    "What these checks mean": [
      "معنای این بررسی\u200cها",
      "ما تعنيه هذه الفحوصات",
      "Qué significan estas comprobaciones",
    ],
    "Database integrity checks whether SQLite can read the database consistently. Foreign-key checks report references that do not point to valid related records. Invitation checks confirm the invitation tables exist; they do not test email delivery or token activation.":
      [
        "بررسی یکپارچگی مشخص می\u200cکند SQLite می\u200cتواند پایگاه داده را به\u200cصورت سازگار بخواند یا نه. بررسی کلید خارجی ارجاع\u200cهایی را گزارش می\u200cکند که به رکورد مرتبط معتبر اشاره ندارند. بررسی دعوت\u200cنامه فقط وجود جدول\u200cها را تأیید می\u200cکند و ارسال ایمیل یا فعال\u200cسازی توکن را آزمایش نمی\u200cکند.",
        "يتحقق فحص سلامة قاعدة البيانات مما إذا كان SQLite يستطيع قراءتها بصورة متسقة. ويبلغ فحص المفاتيح الخارجية عن المراجع التي لا تشير إلى سجلات مرتبطة صالحة. يؤكد فحص الدعوات وجود الجداول فقط ولا يختبر إرسال البريد أو تفعيل الرمز.",
        "La comprobación de integridad verifica que SQLite pueda leer la base de datos de forma coherente. La comprobación de claves externas detecta referencias sin registros relacionados válidos. La comprobación de invitaciones solo confirma que existen las tablas; no prueba el envío de correo ni la activación de tokens.",
      ],
    Healthy: ["سالم", "سليم", "Correcto"],
    "Needs attention": ["نیازمند بررسی", "يتطلب الانتباه", "Requiere atención"],
    "Running read-only checks…": [
      "در حال اجرای بررسی\u200cهای فقط\u200cخواندنی…",
      "جارٍ تشغيل الفحوصات للقراءة فقط…",
      "Ejecutando comprobaciones de solo lectura…",
    ],
    "System checks completed. This is a limited diagnostic, not a complete security audit.":
      [
        "بررسی\u200cهای سامانه تکمیل شد. این یک عیب\u200cیابی محدود است، نه ممیزی کامل امنیتی.",
        "اكتملت فحوصات النظام. هذا تشخيص محدود وليس تدقيقًا أمنيًا كاملًا.",
        "Las comprobaciones finalizaron. Es un diagnóstico limitado, no una auditoría de seguridad completa.",
      ],
    "Could not complete the system health check.": [
      "انجام بررسی سلامت سامانه ممکن نشد.",
      "تعذر إكمال فحص سلامة النظام.",
      "No se pudo completar la comprobación del sistema.",
    ],
    "No activity has been recorded yet.": [
      "هنوز فعالیتی ثبت نشده است.",
      "لم يتم تسجيل أي نشاط بعد.",
      "Aún no se ha registrado actividad.",
    ],
    "Run checks": [
      "اجرای بررسی\u200cها",
      "تشغيل الفحوصات",
      "Ejecutar comprobaciones",
    ],
    "Admin Guide | LEGACY": [
      "راهنمای مدیر | LEGACY",
      "دليل المسؤول | LEGACY",
      "Guía del administrador | LEGACY",
    ],
    "System Health | LEGACY": [
      "سلامت سامانه | LEGACY",
      "سلامة النظام | LEGACY",
      "Estado del sistema | LEGACY",
    ],
    "Administrator Overview": [
      "نمای کلی مدیر سامانه",
      "نظرة عامة للمسؤول",
      "Resumen del administrador",
    ],
    "Administrator role granted to {{email}} using the local promotion script.":
      [
        "نقش مدیر سامانه با استفاده از اسکریپت محلی به {{email}} اعطا شد.",
        "تم منح دور مسؤول النظام إلى {{email}} باستخدام البرنامج النصي المحلي للترقية.",
        "Se concedió el rol de administrador a {{email}} mediante el script local de promoción.",
      ],
    "Updated beneficiary {{beneficiary}} allocation on asset {{asset}} to {{share}}%.":
      [
        "سهم وارث {{beneficiary}} در دارایی {{asset}} به {{share}}٪ تغییر یافت.",
        "تم تحديث حصة المستفيد {{beneficiary}} في الأصل {{asset}} إلى {{share}}٪.",
        "Se actualizó la participación del beneficiario {{beneficiary}} en el activo {{asset}} al {{share}} %.",
      ],
    "Original administrator role restored after schema migration.": [
      "نقش مدیر اصلی پس از مهاجرت ساختار پایگاه داده بازیابی شد.",
      "تمت استعادة دور المسؤول الأصلي بعد ترحيل بنية قاعدة البيانات.",
      "Se restauró el rol de administrador original tras la migración del esquema.",
    ],
    "Beneficiary activated their account.": [
      "وارث حساب خود را فعال کرد.",
      "فعّل المستفيد حسابه.",
      "El beneficiario activó su cuenta.",
    ],
    "Beneficiary share updated": [
      "سهم وارث به\u200cروزرسانی شد",
      "تم تحديث حصة المستفيد",
      "Participación del beneficiario actualizada",
    ],
    "Administrator role granted": [
      "نقش مدیر سامانه اعطا شد",
      "تم منح دور مسؤول النظام",
      "Rol de administrador concedido",
    ],
    "Administrator role restored": [
      "نقش مدیر سامانه بازیابی شد",
      "تمت استعادة دور مسؤول النظام",
      "Rol de administrador restaurado",
    ],
    "YOUR WORKSPACE": ["فضای کاری شما", "مساحة عملك", "TU ESPACIO DE TRABAJO"],
    "PRIVATE WORKSPACE": [
      "فضای کاری خصوصی",
      "مساحة عمل خاصة",
      "ESPACIO PRIVADO",
    ],
    "ACCOUNT OVERVIEW": [
      "نمای کلی حساب",
      "نظرة عامة على الحساب",
      "RESUMEN DE LA CUENTA",
    ],
    "Your LEGACY workspace at a glance.": [
      "نمایی سریع از فضای کاری LEGACY شما.",
      "نظرة سريعة على مساحة عملك في LEGACY.",
      "Un resumen de tu espacio de trabajo LEGACY.",
    ],
    "Your assets": ["دارایی‌های شما", "أصولك", "Tus activos"],
    "Assets you can access": [
      "دارایی‌هایی که به آن‌ها دسترسی دارید",
      "الأصول التي يمكنك الوصول إليها",
      "Activos a los que puedes acceder",
    ],
    "Estimated value": ["ارزش تخمینی", "القيمة التقديرية", "Valor estimado"],
    "Manage your LEGACY account": [
      "مدیریت حساب LEGACY",
      "إدارة حساب LEGACY الخاص بك",
      "Gestiona tu cuenta LEGACY",
    ],
    "Manage assets": ["مدیریت دارایی‌ها", "إدارة الأصول", "Gestionar activos"],
    "View requests": ["مشاهده درخواست‌ها", "عرض الطلبات", "Ver solicitudes"],
    "Review transfer conditions": [
      "بررسی شرایط انتقال",
      "مراجعة شروط النقل",
      "Revisar condiciones de transferencia",
    ],
    "Open documents": ["باز کردن اسناد", "فتح المستندات", "Abrir documentos"],
    "ACCOUNT SECURITY": ["امنیت حساب", "أمان الحساب", "SEGURIDAD DE LA CUENTA"],
    "PAGE INTRODUCTION": [
      "معرفی صفحه",
      "مقدمة الصفحة",
      "INTRODUCCIÓN DE LA PÁGINA",
    ],
    "Estimated Total Value": [
      "ارزش کل تخمینی",
      "القيمة الإجمالية التقديرية",
      "Valor total estimado",
    ],
    "Register Asset": ["ثبت دارایی", "تسجيل أصل", "Registrar activo"],
    "Assign Beneficiary": [
      "تخصیص وارث",
      "تعيين مستفيد",
      "Asignar beneficiario",
    ],
    "CURRENT ALLOCATION": ["تخصیص فعلی", "التوزيع الحالي", "ASIGNACIÓN ACTUAL"],
    "Allocated:": ["تخصیص‌یافته:", "المخصص:", "Asignado:"],
    "Remaining:": ["باقی‌مانده:", "المتبقي:", "Restante:"],
    "REGISTERED ASSETS": [
      "دارایی‌های ثبت‌شده",
      "الأصول المسجلة",
      "ACTIVOS REGISTRADOS",
    ],
    "Registration Date": ["تاریخ ثبت", "تاريخ التسجيل", "Fecha de registro"],
    "INHERITANCE SAFEGUARDS": [
      "ضمانت‌های انتقال میراث",
      "ضمانات الميراث",
      "GARANTÍAS DE HERENCIA",
    ],
    "How a transfer is protected": [
      "چگونه از انتقال محافظت می‌شود",
      "كيف تتم حماية النقل",
      "Cómo se protege una transferencia",
    ],
    "Request submitted": [
      "درخواست ثبت شد",
      "تم تقديم الطلب",
      "Solicitud enviada",
    ],
    "Owner review": ["بررسی مالک", "مراجعة المالك", "Revisión del propietario"],
    "Independent checks": [
      "بررسی‌های مستقل",
      "عمليات تحقق مستقلة",
      "Verificaciones independientes",
    ],
    "Evidence and waiting period": [
      "مدارک و دوره انتظار",
      "الأدلة وفترة الانتظار",
      "Pruebas y período de espera",
    ],
    Execution: ["اجرا", "التنفيذ", "Ejecución"],
    "STEP 1": ["مرحله ۱", "الخطوة ١", "PASO 1"],
    "Select an asset": ["انتخاب دارایی", "اختر أصلًا", "Seleccionar un activo"],
    "STEP 2": ["مرحله ۲", "الخطوة ٢", "PASO 2"],
    "Conditions for this asset": [
      "شرایط این دارایی",
      "شروط هذا الأصل",
      "Condiciones de este activo",
    ],
    "Owner controls": [
      "کنترل‌های مالک",
      "ضوابط المالك",
      "Controles del propietario",
    ],
    "Required approvals": [
      "تأییدهای الزامی",
      "الموافقات المطلوبة",
      "Aprobaciones necesarias",
    ],
    "Beneficiary approval is required": [
      "تأیید وارث الزامی است",
      "موافقة المستفيد مطلوبة",
      "Se requiere la aprobación del beneficiario",
    ],
    "Every other assigned beneficiary must approve": [
      "تمام وارثان دیگرِ تخصیص‌یافته باید تأیید کنند",
      "يجب على جميع المستفيدين الآخرين المعينين الموافقة",
      "Todos los demás beneficiarios asignados deben aprobar",
    ],
    "Assigned lawyer verification is required": [
      "تأیید وکیل تخصیص‌یافته الزامی است",
      "يلزم تحقق المحامي المعين",
      "Se requiere la verificación del abogado asignado",
    ],
    "Required documents": [
      "مدارک الزامی",
      "المستندات المطلوبة",
      "Documentos necesarios",
    ],
    "Death certificate": [
      "گواهی فوت",
      "شهادة الوفاة",
      "Certificado de defunción",
    ],
    "Identity document": [
      "مدرک هویتی",
      "وثيقة الهوية",
      "Documento de identidad",
    ],
    "Cooling-off period (days)": [
      "دوره انتظار (روز)",
      "فترة الانتظار (أيام)",
      "Período de espera (días)",
    ],
    "Save these conditions": [
      "ذخیره این شرایط",
      "حفظ هذه الشروط",
      "Guardar estas condiciones",
    ],
    "LEGAL SUPPORT": ["پشتیبانی حقوقی", "الدعم القانوني", "ASISTENCIA LEGAL"],
    "Invite a lawyer": ["دعوت از وکیل", "دعوة محامٍ", "Invitar a un abogado"],
    "Create lawyer invitation": [
      "ایجاد دعوت‌نامه وکیل",
      "إنشاء دعوة للمحامي",
      "Crear invitación para abogado",
    ],
    "Assign a lawyer to this asset": [
      "تخصیص وکیل به این دارایی",
      "تعيين محامٍ لهذا الأصل",
      "Asignar un abogado a este activo",
    ],
    "Currently assigned": [
      "تخصیص‌یافته فعلی",
      "المعين حاليًا",
      "Asignado actualmente",
    ],
    "No lawyers assigned yet.": [
      "هنوز وکیلی تخصیص داده نشده است.",
      "لم يتم تعيين محامين بعد.",
      "Aún no hay abogados asignados.",
    ],
    "QUICK START GUIDE": [
      "راهنمای شروع سریع",
      "دليل البدء السريع",
      "GUÍA DE INICIO RÁPIDO",
    ],
    "Owner guide": ["راهنمای مالک", "دليل المالك", "Guía del propietario"],
    "Beneficiary guide": [
      "راهنمای وارث",
      "دليل المستفيد",
      "Guía del beneficiario",
    ],
    "Lawyer guide": ["راهنمای وکیل", "دليل المحامي", "Guía del abogado"],
    "What the main sections do": [
      "کاربرد بخش‌های اصلی",
      "وظائف الأقسام الرئيسية",
      "Qué hacen las secciones principales",
    ],
    "Save Changes": ["ذخیره تغییرات", "حفظ التغييرات", "Guardar cambios"],
    "Update Password": [
      "به‌روزرسانی رمز عبور",
      "تحديث كلمة المرور",
      "Actualizar contraseña",
    ],
    "Submit Request": ["ثبت درخواست", "إرسال الطلب", "Enviar solicitud"],
    Filter: ["فیلتر", "تصفية", "Filtrar"],
    Status: ["وضعیت", "الحالة", "Estado"],
    Actions: ["عملیات", "الإجراءات", "Acciones"],
    "Print certificate": ["چاپ گواهی", "طباعة الشهادة", "Imprimir certificado"],
    "Back to requests": [
      "بازگشت به درخواست‌ها",
      "العودة إلى الطلبات",
      "Volver a solicitudes",
    ],
  };

  // این واژه‌نامه، متن‌های راهنما و مراحل انتقال را برای هر هشت زبان ترجمه می‌کند.
  // ترتیب آرایه زبان‌ها این است: fa، ar، es، بعد de، nl، fr، pl و it. هر متن تازه باید برای همه این زبان‌ها ترجمه داشته باشد.
  // Adds more phrases to legacyThreePhrases (fa, ar, es).
  Object.assign(legacyThreePhrases, {
    "How to Use LEGACY | LEGACY": [
      "راهنمای استفاده از LEGACY | LEGACY",
      "كيفية استخدام LEGACY | LEGACY",
      "Cómo usar LEGACY | LEGACY",
    ],
    "How to use LEGACY": [
      "راهنمای استفاده از LEGACY",
      "كيفية استخدام LEGACY",
      "Cómo usar LEGACY",
    ],
    "Follow the steps for your role. Your permissions determine which actions are available.":
      [
        "مراحل مربوط به نقش خود را دنبال کنید. مجوزهای شما مشخص می‌کنند کدام اقدامات در دسترس هستند.",
        "اتبع الخطوات الخاصة بدورك. تحدد صلاحياتك الإجراءات المتاحة لك.",
        "Sigue los pasos de tu función. Tus permisos determinan qué acciones están disponibles.",
      ],
    "Loading your role…": [
      "در حال بارگذاری نقش شما…",
      "جارٍ تحميل دورك…",
      "Cargando tu función…",
    ],
    "This guide is showing the instructions for your owner account.": [
      "این راهنما دستورالعمل‌های حساب مالک شما را نمایش می‌دهد.",
      "يعرض هذا الدليل تعليمات حساب المالك الخاص بك.",
      "Esta guía muestra las instrucciones de tu cuenta de propietario.",
    ],
    "This guide is showing the instructions for your beneficiary account.": [
      "این راهنما دستورالعمل‌های حساب وارث شما را نمایش می‌دهد.",
      "يعرض هذا الدليل تعليمات حساب المستفيد الخاص بك.",
      "Esta guía muestra las instrucciones de tu cuenta de beneficiario.",
    ],
    "This guide is showing the instructions for your lawyer account.": [
      "این راهنما دستورالعمل‌های حساب وکیل شما را نمایش می‌دهد.",
      "يعرض هذا الدليل تعليمات حساب المحامي الخاص بك.",
      "Esta guía muestra las instrucciones de tu cuenta de abogado.",
    ],
    "Your role could not be verified. Please sign in again to view the correct guide.":
      [
        "نقش شما تأیید نشد. برای مشاهده راهنمای درست دوباره وارد شوید.",
        "تعذر التحقق من دورك. يرجى تسجيل الدخول مجددًا لعرض الدليل الصحيح.",
        "No se pudo verificar tu función. Inicia sesión de nuevo para ver la guía correcta.",
      ],
    "You create the estate record and control the transfer conditions.": [
      "شما سوابق دارایی‌ها را ایجاد می‌کنید و شرایط انتقال را کنترل می‌کنید.",
      "أنت تنشئ سجل التركة وتتحكم في شروط النقل.",
      "Creas el registro patrimonial y controlas las condiciones de transferencia.",
    ],
    "Register assets.": [
      "دارایی‌ها را ثبت کنید.",
      "سجّل الأصول.",
      "Registra los activos.",
    ],
    Open: ["باز کنید", "افتح", "Abre"],
    ", add each asset, and provide accurate details and value.": [
      "، هر دارایی را اضافه کنید و جزئیات و ارزش دقیق آن را وارد کنید.",
      "، وأضف كل أصل مع إدخال تفاصيله وقيمته بدقة.",
      " y añade cada activo con sus datos y valor exactos.",
    ],
    "Assign beneficiaries.": [
      "وارثان را تعیین کنید.",
      "عيّن المستفيدين.",
      "Asigna a los beneficiarios.",
    ],
    "Add the people who may inherit and set each person's share. Check that the total allocation does not exceed 100%.":
      [
        "افرادی را که ممکن است ارث ببرند اضافه کنید و سهم هرکدام را تعیین کنید. بررسی کنید مجموع سهم‌ها از ۱۰۰٪ بیشتر نشود.",
        "أضف الأشخاص الذين قد يرثون وحدد حصة كل شخص. تأكد من أن مجموع الحصص لا يتجاوز ١٠٠٪.",
        "Añade a las personas que podrían heredar y define la parte de cada una. Comprueba que el total no supere el 100 %.",
      ],
    "Set transfer rules.": [
      "قوانین انتقال را تنظیم کنید.",
      "حدّد قواعد النقل.",
      "Configura las reglas de transferencia.",
    ],
    "and configure the conditions for each asset, including required beneficiary approval and lawyer verification.":
      [
        "و شرایط هر دارایی را تنظیم کنید؛ از جمله تأیید الزامی وارث و بررسی وکیل.",
        "واضبط شروط كل أصل، بما في ذلك موافقة المستفيد المطلوبة وتحقق المحامي.",
        " y configura las condiciones de cada activo, incluida la aprobación del beneficiario y la verificación del abogado cuando sean obligatorias.",
      ],
    "Review requests.": [
      "درخواست‌ها را بررسی کنید.",
      "راجع الطلبات.",
      "Revisa las solicitudes.",
    ],
    "Read the request and its supporting documents. Move it through the available review statuses and record clear notes.":
      [
        "درخواست و مدارک پشتیبان آن را بخوانید. آن را از وضعیت‌های بررسی موجود عبور دهید و یادداشت‌های روشن ثبت کنید.",
        "اقرأ الطلب والمستندات الداعمة له. حدّث حالته عبر مراحل المراجعة المتاحة وسجّل ملاحظات واضحة.",
        "Lee la solicitud y sus documentos justificativos. Avanza por los estados de revisión disponibles y registra notas claras.",
      ],
    "Complete the required checks.": [
      "بررسی‌های الزامی را تکمیل کنید.",
      "أكمل عمليات التحقق المطلوبة.",
      "Completa las comprobaciones necesarias.",
    ],
    "Do not execute a transfer until every approval and verification required by that asset's rules is complete.":
      [
        "تا زمانی که همه تأییدها و بررسی‌های لازم طبق قوانین آن دارایی تکمیل نشده‌اند، انتقال را اجرا نکنید.",
        "لا تنفّذ أي عملية نقل قبل اكتمال جميع الموافقات وعمليات التحقق المطلوبة وفق قواعد الأصل.",
        "No ejecutes una transferencia hasta que se completen todas las aprobaciones y verificaciones exigidas por las reglas del activo.",
      ],
    "Verify the result.": [
      "نتیجه را بررسی کنید.",
      "تحقق من النتيجة.",
      "Verifica el resultado.",
    ],
    "Review the updated ownership, certificate, and Audit Log after execution.":
      [
        "پس از اجرا، مالکیت به‌روزشده، گواهی و گزارش رویدادها را بررسی کنید.",
        "بعد التنفيذ، راجع الملكية المحدّثة والشهادة وسجل التدقيق.",
        "Después de la ejecución, revisa la titularidad actualizada, el certificado y el registro de auditoría.",
      ],
    "Important: creating a rule does not itself transfer ownership. The transfer workflow and its required approvals must be completed.":
      [
        "مهم: ایجاد یک قانون به‌تنهایی مالکیت را منتقل نمی‌کند. فرایند انتقال و تأییدهای الزامی آن باید تکمیل شوند.",
        "مهم: إنشاء قاعدة لا ينقل الملكية بحد ذاته. يجب إكمال سير عملية النقل والموافقات المطلوبة.",
        "Importante: crear una regla no transfiere la propiedad por sí solo. Deben completarse el proceso de transferencia y sus aprobaciones obligatorias.",
      ],
    "Your access is limited to assets and records shared with your account.": [
      "دسترسی شما به دارایی‌ها و سوابقی محدود است که با حساب شما به اشتراک گذاشته شده‌اند.",
      "يقتصر وصولك على الأصول والسجلات التي تمت مشاركتها مع حسابك.",
      "Tu acceso se limita a los activos y registros compartidos con tu cuenta.",
    ],
    "Check your dashboard.": [
      "داشبورد خود را بررسی کنید.",
      "راجع لوحة التحكم الخاصة بك.",
      "Consulta tu panel.",
    ],
    "Review your assigned assets, displayed share, and recent activity.": [
      "دارایی‌های تخصیص‌یافته، سهم نمایش‌داده‌شده و فعالیت‌های اخیر را بررسی کنید.",
      "راجع الأصول المخصصة لك والحصة المعروضة والنشاط الأخير.",
      "Revisa los activos asignados, tu participación y la actividad reciente.",
    ],
    "Review asset details and rules.": [
      "جزئیات دارایی و قوانین آن را بررسی کنید.",
      "راجع تفاصيل الأصل وقواعده.",
      "Revisa los detalles y las reglas del activo.",
    ],
    "Read the conditions attached to each asset before submitting a request.": [
      "پیش از ثبت درخواست، شرایط مربوط به هر دارایی را بخوانید.",
      "اقرأ الشروط المرتبطة بكل أصل قبل تقديم الطلب.",
      "Lee las condiciones de cada activo antes de enviar una solicitud.",
    ],
    "Submit a request when needed.": [
      "در صورت نیاز درخواست ثبت کنید.",
      "قدّم طلبًا عند الحاجة.",
      "Envía una solicitud cuando sea necesario.",
    ],
    Use: ["استفاده کنید از", "استخدم", "Usa"],
    ", select the relevant asset, explain the request, and provide the required information.":
      [
        "، دارایی مربوط را انتخاب کنید، درخواست را توضیح دهید و اطلاعات لازم را ارائه کنید.",
        "، وحدد الأصل المعني واشرح الطلب وقدّم المعلومات المطلوبة.",
        ", selecciona el activo correspondiente, explica la solicitud y proporciona la información necesaria.",
      ],
    "Provide supporting documents.": [
      "مدارک پشتیبان را ارائه کنید.",
      "قدّم المستندات الداعمة.",
      "Aporta los documentos justificativos.",
    ],
    "where the workflow asks for evidence, and monitor its review status.": [
      "در جایی که فرایند ارائه مدرک را می‌خواهد، و وضعیت بررسی آن را پیگیری کنید.",
      "عندما تتطلب العملية أدلة، وتابع حالة مراجعتها.",
      " cuando el proceso solicite pruebas y sigue su estado de revisión.",
    ],
    "Respond to approval steps.": [
      "به مراحل تأیید پاسخ دهید.",
      "استجب لخطوات الموافقة.",
      "Responde a los pasos de aprobación.",
    ],
    "If beneficiary approval is requested, review the details carefully and submit your decision through the available action.":
      [
        "اگر تأیید وارث درخواست شد، جزئیات را با دقت بررسی کنید و تصمیم خود را از طریق گزینه موجود ثبت کنید.",
        "إذا طُلبت موافقة المستفيد، فراجع التفاصيل بعناية وسجّل قرارك من خلال الإجراء المتاح.",
        "Si se solicita la aprobación del beneficiario, revisa los detalles con atención y registra tu decisión mediante la acción disponible.",
      ],
    "Track progress.": [
      "پیشرفت را پیگیری کنید.",
      "تابع التقدم.",
      "Haz seguimiento del progreso.",
    ],
    "Check request status and Audit Log. A submitted request is not the same as an approved or executed transfer.":
      [
        "وضعیت درخواست و گزارش رویدادها را بررسی کنید. ثبت درخواست به معنای تأیید یا اجرای انتقال نیست.",
        "تحقق من حالة الطلب وسجل التدقيق. تقديم الطلب لا يعني الموافقة على النقل أو تنفيذه.",
        "Consulta el estado de la solicitud y el registro de auditoría. Enviar una solicitud no significa que la transferencia esté aprobada ni ejecutada.",
      ],
    "Important: a beneficiary cannot change an owner's transfer rules or execute a transfer unless the system explicitly grants that action.":
      [
        "مهم: وارث نمی‌تواند قوانین انتقال مالک را تغییر دهد یا انتقالی را اجرا کند، مگر اینکه سامانه صراحتاً چنین اجازه‌ای بدهد.",
        "مهم: لا يمكن للمستفيد تغيير قواعد النقل التي وضعها المالك أو تنفيذ عملية نقل ما لم يمنحه النظام هذا الإذن صراحةً.",
        "Importante: un beneficiario no puede cambiar las reglas de transferencia del propietario ni ejecutarla, salvo que el sistema le conceda expresamente ese permiso.",
      ],
    "Your workspace supports legal review of assigned assets and requests; it does not make you the asset owner.":
      [
        "فضای کاری شما بررسی حقوقی دارایی‌ها و درخواست‌های تخصیص‌یافته را پشتیبانی می‌کند؛ اما شما را مالک دارایی نمی‌کند.",
        "تتيح مساحة عملك المراجعة القانونية للأصول والطلبات المخصصة لك، لكنها لا تجعلك مالكًا للأصل.",
        "Tu espacio de trabajo permite revisar legalmente los activos y solicitudes asignados, pero no te convierte en propietario del activo.",
      ],
    "Open assigned work.": [
      "کارهای تخصیص‌یافته را باز کنید.",
      "افتح المهام المخصصة لك.",
      "Abre el trabajo asignado.",
    ],
    "Check the assets, transfer rules, requests, and documents linked to your account.":
      [
        "دارایی‌ها، قوانین انتقال، درخواست‌ها و اسناد مرتبط با حساب خود را بررسی کنید.",
        "راجع الأصول وقواعد النقل والطلبات والمستندات المرتبطة بحسابك.",
        "Consulta los activos, las reglas de transferencia, las solicitudes y los documentos vinculados a tu cuenta.",
      ],
    "Review the rule conditions.": [
      "شرایط قوانین را بررسی کنید.",
      "راجع شروط القواعد.",
      "Revisa las condiciones de las reglas.",
    ],
    "Identify whether lawyer verification is required and what evidence must be checked.":
      [
        "مشخص کنید آیا بررسی وکیل الزامی است و چه مدارکی باید بررسی شوند.",
        "حدد ما إذا كان تحقق المحامي مطلوبًا وما الأدلة التي يجب فحصها.",
        "Determina si se requiere la verificación del abogado y qué pruebas deben revisarse.",
      ],
    "Examine the request and documents.": [
      "درخواست و اسناد را بررسی کنید.",
      "افحص الطلب والمستندات.",
      "Examina la solicitud y los documentos.",
    ],
    "Confirm that the submitted information is relevant and sufficient for the requested review.":
      [
        "تأیید کنید اطلاعات ارائه‌شده برای بررسی موردنظر مرتبط و کافی هستند.",
        "تأكد من أن المعلومات المقدمة ذات صلة وكافية للمراجعة المطلوبة.",
        "Confirma que la información enviada sea pertinente y suficiente para la revisión solicitada.",
      ],
    "Record your verification.": [
      "نتیجه بررسی خود را ثبت کنید.",
      "سجّل نتيجة التحقق.",
      "Registra tu verificación.",
    ],
    "Use the available lawyer review action and add a clear note. Do not mark a request verified without completing the review.":
      [
        "از گزینه بررسی وکیل استفاده کنید و یادداشتی روشن بیفزایید. پیش از تکمیل بررسی، درخواست را تأییدشده علامت نزنید.",
        "استخدم إجراء مراجعة المحامي المتاح وأضف ملاحظة واضحة. لا تضع علامة التحقق على الطلب قبل إكمال المراجعة.",
        "Usa la acción de revisión jurídica disponible y añade una nota clara. No marques una solicitud como verificada sin completar la revisión.",
      ],
    "Track the outcome.": [
      "نتیجه را پیگیری کنید.",
      "تابع النتيجة.",
      "Haz seguimiento del resultado.",
    ],
    "Check whether the owner has completed their part and whether all required approvals are satisfied.":
      [
        "بررسی کنید آیا مالک بخش مربوط به خود را تکمیل کرده و همه تأییدهای لازم دریافت شده‌اند.",
        "تحقق مما إذا كان المالك قد أكمل الجزء الخاص به وما إذا كانت جميع الموافقات المطلوبة قد استوفيت.",
        "Comprueba si el propietario ha completado su parte y si se han obtenido todas las aprobaciones necesarias.",
      ],
    "Keep an audit trail.": [
      "سوابق قابل پیگیری را حفظ کنید.",
      "احتفظ بسجل تدقيق.",
      "Mantén un registro de auditoría.",
    ],
    "Use the Audit Log to review recorded activity related to your assigned work.":
      [
        "از گزارش رویدادها برای بررسی فعالیت‌های ثبت‌شده مرتبط با کار تخصیص‌یافته خود استفاده کنید.",
        "استخدم سجل التدقيق لمراجعة النشاط المسجل المرتبط بالمهام المخصصة لك.",
        "Usa el registro de auditoría para revisar la actividad registrada relacionada con tu trabajo asignado.",
      ],
    "Important: lawyer verification is one control in the workflow. It does not replace owner authorization or beneficiary approval when those are required.":
      [
        "مهم: بررسی وکیل یکی از کنترل‌های فرایند است. این بررسی جایگزین مجوز مالک یا تأیید وارث در موارد الزامی نمی‌شود.",
        "مهم: تحقق المحامي أحد ضوابط سير العمل. ولا يحل محل تفويض المالك أو موافقة المستفيد عند اشتراطهما.",
        "Importante: la verificación del abogado es un control del proceso. No sustituye la autorización del propietario ni la aprobación del beneficiario cuando sean obligatorias.",
      ],
    "Role-specific summary of the information you are allowed to see.": [
      "خلاصه‌ای متناسب با نقش شما از اطلاعاتی که مجاز به مشاهده آن هستید.",
      "ملخص خاص بدورك للمعلومات المسموح لك برؤيتها.",
      "Resumen específico de tu función con la información que tienes permiso para ver.",
    ],
    Assets: ["دارایی‌ها", "الأصول", "Activos"],
    "Asset records and permitted ownership or assignment details.": [
      "سوابق دارایی و جزئیات مجاز مالکیت یا تخصیص.",
      "سجلات الأصول وتفاصيل الملكية أو التخصيص المسموح بها.",
      "Registros de activos y detalles permitidos de propiedad o asignación.",
    ],
    "Conditions that must be met before a transfer can proceed.": [
      "شرایطی که پیش از انجام انتقال باید برآورده شوند.",
      "الشروط التي يجب استيفاؤها قبل تنفيذ النقل.",
      "Condiciones que deben cumplirse antes de realizar una transferencia.",
    ],
    "Submission, review, approval, rejection, and execution tracking.": [
      "ثبت، بررسی، تأیید، رد و پیگیری اجرای درخواست‌ها.",
      "تقديم الطلبات ومراجعتها والموافقة عليها أو رفضها وتتبع تنفيذها.",
      "Envío, revisión, aprobación, rechazo y seguimiento de la ejecución.",
    ],
    "Supporting evidence and its review status.": [
      "مدارک پشتیبان و وضعیت بررسی آن‌ها.",
      "الأدلة الداعمة وحالة مراجعتها.",
      "Documentación justificativa y su estado de revisión.",
    ],
    "Recorded actions for accountability and traceability.": [
      "اقدامات ثبت‌شده برای پاسخ‌گویی و قابلیت پیگیری.",
      "الإجراءات المسجلة للمساءلة وإمكانية التتبع.",
      "Acciones registradas para garantizar la rendición de cuentas y la trazabilidad.",
    ],
    "Your account information, password, and sign-out controls.": [
      "اطلاعات حساب، رمز عبور و گزینه‌های خروج شما.",
      "معلومات حسابك وكلمة المرور وخيارات تسجيل الخروج.",
      "La información de tu cuenta, tu contraseña y los controles para cerrar sesión.",
    ],
    "Transfer Rules | LEGACY": [
      "قوانین انتقال | LEGACY",
      "قواعد النقل | LEGACY",
      "Reglas de transferencia | LEGACY",
    ],
    "Each asset has its own conditions. A transfer can proceed only after every required condition is satisfied.":
      [
        "هر دارایی شرایط مخصوص به خود را دارد. انتقال تنها پس از برآورده‌شدن همه شرایط الزامی امکان‌پذیر است.",
        "لكل أصل شروطه الخاصة. لا يمكن إتمام النقل إلا بعد استيفاء جميع الشروط المطلوبة.",
        "Cada activo tiene sus propias condiciones. La transferencia solo puede realizarse cuando se cumplan todas las condiciones obligatorias.",
      ],
    "An eligible beneficiary requests the assigned share of an asset.": [
      "وارث واجد شرایط، سهم تخصیص‌یافته از یک دارایی را درخواست می‌کند.",
      "يطلب المستفيد المؤهل الحصة المخصصة له من الأصل.",
      "Un beneficiario que cumple los requisitos solicita la parte asignada de un activo.",
    ],
    "The owner reviews the request and moves it into the review workflow.": [
      "مالک درخواست را بررسی می‌کند و آن را وارد فرایند بررسی می‌سازد.",
      "يراجع المالك الطلب وينقله إلى مسار المراجعة.",
      "El propietario revisa la solicitud y la incorpora al proceso de revisión.",
    ],
    "Required beneficiary approvals and the assigned lawyer's verification are recorded separately.":
      [
        "تأییدهای الزامی وارثان و بررسی وکیل تخصیص‌یافته به‌صورت جداگانه ثبت می‌شوند.",
        "تُسجّل موافقات المستفيدين المطلوبة وتحقق المحامي المعين كلٌ على حدة.",
        "Las aprobaciones obligatorias de los beneficiarios y la verificación del abogado asignado se registran por separado.",
      ],
    "Required documents must be reviewed and any configured cooling-off period must finish.":
      [
        "مدارک الزامی باید بررسی شوند و هر دوره انتظار تنظیم‌شده باید به پایان برسد.",
        "يجب مراجعة المستندات المطلوبة وانتهاء أي فترة انتظار محددة.",
        "Deben revisarse los documentos obligatorios y debe finalizar cualquier período de espera configurado.",
      ],
    "The transfer is executed only when all conditions configured for that asset are met.":
      [
        "انتقال تنها زمانی اجرا می‌شود که همه شرایط تنظیم‌شده برای آن دارایی برآورده شده باشند.",
        "لا يُنفّذ النقل إلا عند استيفاء جميع الشروط المحددة لذلك الأصل.",
        "La transferencia solo se ejecuta cuando se cumplen todas las condiciones configuradas para ese activo.",
      ],
    "A rule describes the conditions for a transfer. It does not itself transfer ownership or give anyone permission to bypass the request workflow.":
      [
        "یک قانون، شرایط انتقال را مشخص می‌کند. خود قانون مالکیت را منتقل نمی‌کند و به هیچ‌کس اجازه دور زدن فرایند درخواست را نمی‌دهد.",
        "تحدد القاعدة شروط النقل. لكنها لا تنقل الملكية بحد ذاتها ولا تمنح أي شخص إذنًا بتجاوز مسار الطلب.",
        "Una regla describe las condiciones de una transferencia. No transfiere la propiedad por sí sola ni permite omitir el proceso de solicitud.",
      ],
    "Choose an asset you own or one assigned to your account to view its current conditions.":
      [
        "برای مشاهده شرایط فعلی، دارایی متعلق به خود یا دارایی تخصیص‌یافته به حساب خود را انتخاب کنید.",
        "اختر أصلًا تملكه أو أصلًا مخصصًا لحسابك لعرض شروطه الحالية.",
        "Elige un activo de tu propiedad o asignado a tu cuenta para ver sus condiciones actuales.",
      ],
    "Loading your assets…": [
      "در حال بارگذاری دارایی‌های شما…",
      "جارٍ تحميل أصولك…",
      "Cargando tus activos…",
    ],
    "Loading assets assigned to your account…": [
      "در حال بارگذاری دارایی‌های تخصیص‌یافته به حساب شما…",
      "جارٍ تحميل الأصول المخصصة لحسابك…",
      "Cargando los activos asignados a tu cuenta…",
    ],
    "Owners can edit these settings. Beneficiaries and lawyers can only view them.":
      [
        "مالکان می‌توانند این تنظیمات را ویرایش کنند. وارثان و وکلا فقط می‌توانند آن‌ها را مشاهده کنند.",
        "يمكن للمالكين تعديل هذه الإعدادات. ويمكن للمستفيدين والمحامين عرضها فقط.",
        "Los propietarios pueden editar estos ajustes. Los beneficiarios y abogados solo pueden consultarlos.",
      ],
    "The beneficiary decision must be recorded before execution.": [
      "تصمیم وارث باید پیش از اجرا ثبت شود.",
      "يجب تسجيل قرار المستفيد قبل التنفيذ.",
      "La decisión del beneficiario debe registrarse antes de la ejecución.",
    ],
    "Each eligible co-beneficiary gives an independent decision. The requester cannot approve their own request.":
      [
        "هر وارث واجد شرایط، تصمیمی مستقل ثبت می‌کند. درخواست‌دهنده نمی‌تواند درخواست خودش را تأیید کند.",
        "يصدر كل مستفيد مشارك مؤهل قرارًا مستقلًا. ولا يجوز لمقدم الطلب الموافقة على طلبه بنفسه.",
        "Cada coheredero que cumpla los requisitos emite una decisión independiente. El solicitante no puede aprobar su propia solicitud.",
      ],
    "The lawyer independently reviews the request and required evidence.": [
      "وکیل درخواست و مدارک الزامی را به‌طور مستقل بررسی می‌کند.",
      "يراجع المحامي الطلب والأدلة المطلوبة بشكل مستقل.",
      "El abogado revisa de forma independiente la solicitud y las pruebas necesarias.",
    ],
    "Administrator execution approval is required": [
      "تأیید اجرای مدیر سامانه الزامی است",
      "موافقة المسؤول على التنفيذ مطلوبة",
      "Se requiere la aprobación de ejecución del administrador",
    ],
    "An administrator must authorize the final execution after the other checks pass.":
      [
        "پس از گذراندن سایر بررسی‌ها، مدیر سامانه باید اجرای نهایی را مجاز کند.",
        "يجب على المسؤول الإذن بالتنفيذ النهائي بعد اجتياز عمليات التحقق الأخرى.",
        "Un administrador debe autorizar la ejecución final una vez superadas las demás comprobaciones.",
      ],
    "A death certificate must be attached and verified when this condition applies.":
      [
        "در صورت اعمال این شرط، گواهی فوت باید پیوست و تأیید شود.",
        "عند انطباق هذا الشرط، يجب إرفاق شهادة الوفاة والتحقق منها.",
        "Cuando se aplique esta condición, debe adjuntarse y verificarse un certificado de defunción.",
      ],
    "An identity document must be attached and verified.": [
      "مدرک هویتی باید پیوست و تأیید شود.",
      "يجب إرفاق وثيقة هوية والتحقق منها.",
      "Debe adjuntarse y verificarse un documento de identidad.",
    ],
    "A transfer cannot be executed until this number of days has passed after the required approval stage.":
      [
        "تا سپری‌شدن این تعداد روز پس از مرحله تأیید الزامی، انتقال قابل اجرا نیست.",
        "لا يمكن تنفيذ النقل حتى انقضاء هذا العدد من الأيام بعد مرحلة الموافقة المطلوبة.",
        "La transferencia no puede ejecutarse hasta que transcurra este número de días después de la fase de aprobación obligatoria.",
      ],
    "Select an asset to see its transfer conditions.": [
      "برای مشاهده شرایط انتقال، یک دارایی انتخاب کنید.",
      "اختر أصلًا لعرض شروط نقله.",
      "Selecciona un activo para ver sus condiciones de transferencia.",
    ],
    "Create an invitation for a lawyer who should review requests for your assets.":
      [
        "برای وکیلی که باید درخواست‌های مربوط به دارایی‌های شما را بررسی کند دعوت‌نامه ایجاد کنید.",
        "أنشئ دعوة لمحامٍ ينبغي أن يراجع الطلبات المتعلقة بأصولك.",
        "Crea una invitación para el abogado que revisará las solicitudes relacionadas con tus activos.",
      ],
    "Lawyer full name": [
      "نام کامل وکیل",
      "الاسم الكامل للمحامي",
      "Nombre completo del abogado",
    ],
    "Lawyer email": [
      "ایمیل وکیل",
      "البريد الإلكتروني للمحامي",
      "Correo electrónico del abogado",
    ],
    "Lawyer activation token": [
      "توکن فعال‌سازی وکیل",
      "رمز تفعيل المحامي",
      "Token de activación del abogado",
    ],
    "Share this token securely. It expires in 24 hours.": [
      "این توکن را به‌صورت امن به اشتراک بگذارید. پس از ۲۴ ساعت منقضی می‌شود.",
      "شارك هذا الرمز بأمان. تنتهي صلاحيته خلال ٢٤ ساعة.",
      "Comparte este token de forma segura. Caduca en 24 horas.",
    ],
    "Copy token": ["کپی توکن", "نسخ الرمز", "Copiar token"],
    "LEGAL ASSIGNMENT": ["تخصیص حقوقی", "التعيين القانوني", "ASIGNACIÓN LEGAL"],
    "Available lawyers": [
      "وکلای در دسترس",
      "المحامون المتاحون",
      "Abogados disponibles",
    ],
    "Assign lawyer": ["تخصیص وکیل", "تعيين محامٍ", "Asignar abogado"],
    "LEGACY © 2026 — Digital Inheritance Management": [
      "LEGACY © ۲۰۲۶ — مدیریت میراث دیجیتال",
      "LEGACY © ٢٠٢٦ — إدارة الميراث الرقمي",
      "LEGACY © 2026 — Gestión de herencias digitales",
    ],
    Light: ["روشن", "فاتح", "Claro"],
    Dark: ["تیره", "داكن", "Oscuro"],
    "Switch to light theme": [
      "تغییر به پوسته روشن",
      "التبديل إلى المظهر الفاتح",
      "Cambiar al tema claro",
    ],
    "Switch to dark theme": [
      "تغییر به پوسته تیره",
      "التبديل إلى المظهر الداكن",
      "Cambiar al tema oscuro",
    ],
  });

  // Adds more phrases to localizedPhrases (de, nl, fr, pl, it).
  Object.assign(localizedPhrases, {
    "This guide is showing the instructions for your owner account.": [
      "Diese Anleitung zeigt die Hinweise für Ihr Eigentümerkonto.",
      "Deze handleiding toont de instructies voor uw eigenaarsaccount.",
      "Ce guide présente les instructions destinées à votre compte propriétaire.",
      "Ten przewodnik pokazuje instrukcje dla konta właściciela.",
      "Questa guida mostra le istruzioni per il tuo account proprietario.",
    ],
    "This guide is showing the instructions for your beneficiary account.": [
      "Diese Anleitung zeigt die Hinweise für Ihr Begünstigtenkonto.",
      "Deze handleiding toont de instructies voor uw begunstigdenaccount.",
      "Ce guide présente les instructions destinées à votre compte bénéficiaire.",
      "Ten przewodnik pokazuje instrukcje dla konta beneficjenta.",
      "Questa guida mostra le istruzioni per il tuo account beneficiario.",
    ],
    "This guide is showing the instructions for your lawyer account.": [
      "Diese Anleitung zeigt die Hinweise für Ihr Anwaltskonto.",
      "Deze handleiding toont de instructies voor uw advocatenaccount.",
      "Ce guide présente les instructions destinées à votre compte avocat.",
      "Ten przewodnik pokazuje instrukcje dla konta prawnika.",
      "Questa guida mostra le istruzioni per il tuo account avvocato.",
    ],
    "Your role could not be verified. Please sign in again to view the correct guide.":
      [
        "Ihre Rolle konnte nicht bestätigt werden. Melden Sie sich erneut an, um die richtige Anleitung zu sehen.",
        "Uw rol kon niet worden geverifieerd. Meld u opnieuw aan om de juiste handleiding te bekijken.",
        "Votre rôle n’a pas pu être vérifié. Reconnectez-vous pour afficher le guide approprié.",
        "Nie udało się zweryfikować Twojej roli. Zaloguj się ponownie, aby wyświetlić właściwy przewodnik.",
        "Non è stato possibile verificare il tuo ruolo. Accedi di nuovo per visualizzare la guida corretta.",
      ],
    "How to Use LEGACY | LEGACY": [
      "LEGACY verwenden | LEGACY",
      "LEGACY gebruiken | LEGACY",
      "Utiliser LEGACY | LEGACY",
      "Jak korzystać z LEGACY | LEGACY",
      "Come usare LEGACY | LEGACY",
    ],
    "How to use LEGACY": [
      "LEGACY verwenden",
      "LEGACY gebruiken",
      "Utiliser LEGACY",
      "Jak korzystać z LEGACY",
      "Come usare LEGACY",
    ],
    "Follow the steps for your role. Your permissions determine which actions are available.":
      [
        "Befolgen Sie die Schritte für Ihre Rolle. Ihre Berechtigungen bestimmen, welche Aktionen verfügbar sind.",
        "Volg de stappen voor uw rol. Uw machtigingen bepalen welke acties beschikbaar zijn.",
        "Suivez les étapes correspondant à votre rôle. Vos autorisations déterminent les actions disponibles.",
        "Postępuj zgodnie z instrukcjami dla swojej roli. Uprawnienia określają dostępne działania.",
        "Segui i passaggi previsti per il tuo ruolo. Le autorizzazioni determinano le azioni disponibili.",
      ],
    "Loading your role…": [
      "Ihre Rolle wird geladen…",
      "Uw rol wordt geladen…",
      "Chargement de votre rôle…",
      "Ładowanie Twojej roli…",
      "Caricamento del tuo ruolo…",
    ],
    "You create the estate record and control the transfer conditions.": [
      "Sie erstellen den Nachlasseintrag und bestimmen die Übertragungsbedingungen.",
      "U maakt het nalatenschapsrecord aan en beheert de overdrachtsvoorwaarden.",
      "Vous créez le dossier patrimonial et contrôlez les conditions de transfert.",
      "Tworzysz rejestr majątku i kontrolujesz warunki przekazania.",
      "Crei il registro patrimoniale e controlli le condizioni di trasferimento.",
    ],
    "Register assets.": [
      "Registrieren Sie Vermögenswerte.",
      "Registreer bezittingen.",
      "Enregistrez les biens.",
      "Zarejestruj aktywa.",
      "Registra i beni.",
    ],
    Open: ["Öffnen Sie", "Open", "Ouvrez", "Otwórz", "Apri"],
    ", add each asset, and provide accurate details and value.": [
      ", fügen Sie jeden Vermögenswert hinzu und geben Sie genaue Angaben und Werte ein.",
      ", voeg elk bezit toe en geef de juiste gegevens en waarde op.",
      ", ajoutez chaque actif et indiquez des informations et une valeur exactes.",
      ", dodaj każde aktywo i podaj dokładne dane oraz wartość.",
      ", aggiungi ogni bene e inserisci dettagli e valore accurati.",
    ],
    "Assign beneficiaries.": [
      "Weisen Sie Begünstigte zu.",
      "Wijs begunstigden toe.",
      "Attribuez les bénéficiaires.",
      "Przypisz beneficjentów.",
      "Assegna i beneficiari.",
    ],
    "Add the people who may inherit and set each person's share. Check that the total allocation does not exceed 100%.":
      [
        "Fügen Sie mögliche Erben hinzu und legen Sie deren Anteile fest. Die Gesamtzuweisung darf 100 % nicht überschreiten.",
        "Voeg mogelijke erfgenamen toe en stel hun aandeel in. De totale verdeling mag niet hoger zijn dan 100%.",
        "Ajoutez les personnes susceptibles d’hériter et définissez leur part. La répartition totale ne doit pas dépasser 100 %.",
        "Dodaj osoby uprawnione do dziedziczenia i określ ich udziały. Łączny przydział nie może przekroczyć 100%.",
        "Aggiungi i possibili eredi e definisci la quota di ciascuno. La ripartizione totale non può superare il 100%.",
      ],
    "Set transfer rules.": [
      "Legen Sie Übertragungsregeln fest.",
      "Stel overdrachtsregels in.",
      "Définissez les règles de transfert.",
      "Ustal zasady przekazania.",
      "Imposta le regole di trasferimento.",
    ],
    "and configure the conditions for each asset, including required beneficiary approval and lawyer verification.":
      [
        "und konfigurieren Sie die Bedingungen für jeden Vermögenswert, einschließlich erforderlicher Zustimmung der Begünstigten und anwaltlicher Prüfung.",
        "en stel de voorwaarden voor elk bezit in, waaronder vereiste goedkeuring door begunstigden en verificatie door een advocaat.",
        "et configurez les conditions de chaque actif, notamment l’approbation requise du bénéficiaire et la vérification par un avocat.",
        "i skonfiguruj warunki każdego aktywa, w tym wymaganą zgodę beneficjenta i weryfikację prawnika.",
        "e configura le condizioni di ogni bene, inclusa l’approvazione richiesta del beneficiario e la verifica dell’avvocato.",
      ],
    "Review requests.": [
      "Prüfen Sie Anfragen.",
      "Beoordeel verzoeken.",
      "Examinez les demandes.",
      "Rozpatruj wnioski.",
      "Esamina le richieste.",
    ],
    "Read the request and its supporting documents. Move it through the available review statuses and record clear notes.":
      [
        "Lesen Sie den Antrag und die zugehörigen Dokumente. Aktualisieren Sie den Prüfstatus und hinterlegen Sie klare Anmerkungen.",
        "Lees het verzoek en de ondersteunende documenten. Werk de beoordelingsstatus bij en noteer duidelijke opmerkingen.",
        "Lisez la demande et ses justificatifs. Faites-la progresser dans les statuts de vérification disponibles et consignez des notes claires.",
        "Przeczytaj wniosek i dokumenty. Zmieniaj dostępny status weryfikacji i zapisuj jasne uwagi.",
        "Leggi la richiesta e i documenti allegati. Aggiorna lo stato di revisione e registra note chiare.",
      ],
    "Complete the required checks.": [
      "Schließen Sie die erforderlichen Prüfungen ab.",
      "Voer de vereiste controles uit.",
      "Effectuez les vérifications requises.",
      "Wykonaj wymagane kontrole.",
      "Completa i controlli richiesti.",
    ],
    "Do not execute a transfer until every approval and verification required by that asset's rules is complete.":
      [
        "Führen Sie keine Übertragung aus, bevor alle gemäß den Regeln des Vermögenswerts erforderlichen Genehmigungen und Prüfungen abgeschlossen sind.",
        "Voer geen overdracht uit voordat alle goedkeuringen en controles volgens de regels voor het bezit zijn afgerond.",
        "N’exécutez aucun transfert avant que toutes les approbations et vérifications prévues par les règles du bien soient terminées.",
        "Nie wykonuj transferu, dopóki nie zostaną uzyskane wszystkie zgody i weryfikacje wymagane przez zasady danego aktywa.",
        "Non eseguire il trasferimento finché non sono state completate tutte le approvazioni e verifiche previste dalle regole del bene.",
      ],
    "Verify the result.": [
      "Überprüfen Sie das Ergebnis.",
      "Controleer het resultaat.",
      "Vérifiez le résultat.",
      "Zweryfikuj wynik.",
      "Verifica il risultato.",
    ],
    "Review the updated ownership, certificate, and Audit Log after execution.":
      [
        "Prüfen Sie nach der Ausführung die aktualisierten Eigentumsverhältnisse, das Zertifikat und das Prüfprotokoll.",
        "Controleer na uitvoering de bijgewerkte eigendomssituatie, het certificaat en het auditlogboek.",
        "Après l’exécution, vérifiez la propriété mise à jour, le certificat et le journal d’audit.",
        "Po wykonaniu sprawdź zaktualizowaną własność, certyfikat i dziennik audytu.",
        "Dopo l’esecuzione, controlla la proprietà aggiornata, il certificato e il registro di controllo.",
      ],
    "Important: creating a rule does not itself transfer ownership. The transfer workflow and its required approvals must be completed.":
      [
        "Wichtig: Eine Regel überträgt nicht selbst das Eigentum. Der Übertragungsprozess und alle erforderlichen Genehmigungen müssen abgeschlossen werden.",
        "Belangrijk: een regel draagt niet zelf het eigendom over. De overdrachtsprocedure en alle vereiste goedkeuringen moeten worden afgerond.",
        "Important : une règle ne transfère pas la propriété à elle seule. Le processus de transfert et les approbations requises doivent être terminés.",
        "Ważne: sama reguła nie przenosi własności. Należy ukończyć proces przekazania i uzyskać wszystkie wymagane zgody.",
        "Importante: una regola non trasferisce da sola la proprietà. Occorre completare la procedura di trasferimento e ottenere tutte le approvazioni richieste.",
      ],
    "Your access is limited to assets and records shared with your account.": [
      "Ihr Zugriff ist auf Vermögenswerte und Datensätze beschränkt, die für Ihr Konto freigegeben wurden.",
      "Uw toegang is beperkt tot bezittingen en gegevens die met uw account zijn gedeeld.",
      "Votre accès est limité aux actifs et aux dossiers partagés avec votre compte.",
      "Masz dostęp tylko do aktywów i danych udostępnionych Twojemu kontu.",
      "L’accesso è limitato ai beni e ai record condivisi con il tuo account.",
    ],
    "Check your dashboard.": [
      "Prüfen Sie Ihr Dashboard.",
      "Bekijk uw dashboard.",
      "Consultez votre tableau de bord.",
      "Sprawdź swój pulpit.",
      "Controlla la dashboard.",
    ],
    "Review your assigned assets, displayed share, and recent activity.": [
      "Prüfen Sie Ihre zugewiesenen Vermögenswerte, Ihren angezeigten Anteil und die letzten Aktivitäten.",
      "Bekijk uw toegewezen bezittingen, weergegeven aandeel en recente activiteit.",
      "Consultez les biens qui vous sont attribués, votre part affichée et les activités récentes.",
      "Sprawdź przypisane aktywa, wyświetlany udział i ostatnią aktywność.",
      "Controlla i beni assegnati, la quota visualizzata e l’attività recente.",
    ],
    "Review asset details and rules.": [
      "Prüfen Sie die Vermögensdetails und Regeln.",
      "Bekijk de gegevens en regels van het bezit.",
      "Examinez les détails du bien et ses règles.",
      "Sprawdź szczegóły aktywa i zasady.",
      "Esamina i dettagli e le regole del bene.",
    ],
    "Read the conditions attached to each asset before submitting a request.": [
      "Lesen Sie vor dem Einreichen eines Antrags die Bedingungen des jeweiligen Vermögenswerts.",
      "Lees de voorwaarden van elk bezit voordat u een verzoek indient.",
      "Lisez les conditions associées à chaque bien avant de soumettre une demande.",
      "Przeczytaj warunki przypisane do każdego aktywa przed złożeniem wniosku.",
      "Leggi le condizioni associate a ciascun bene prima di inviare una richiesta.",
    ],
    "Submit a request when needed.": [
      "Reichen Sie bei Bedarf einen Antrag ein.",
      "Dien indien nodig een verzoek in.",
      "Soumettez une demande si nécessaire.",
      "Złóż wniosek w razie potrzeby.",
      "Invia una richiesta quando necessario.",
    ],
    Use: ["Verwenden Sie", "Gebruik", "Utilisez", "Użyj", "Usa"],
    ", select the relevant asset, explain the request, and provide the required information.":
      [
        ", wählen Sie den betreffenden Vermögenswert aus, erläutern Sie den Antrag und geben Sie die erforderlichen Informationen an.",
        ", selecteer het betreffende bezit, licht het verzoek toe en verstrek de vereiste informatie.",
        ", sélectionnez le bien concerné, expliquez la demande et fournissez les informations requises.",
        ", wybierz odpowiednie aktywo, opisz wniosek i podaj wymagane informacje.",
        ", seleziona il bene pertinente, spiega la richiesta e fornisci le informazioni necessarie.",
      ],
    "Provide supporting documents.": [
      "Stellen Sie Nachweise bereit.",
      "Lever ondersteunende documenten aan.",
      "Fournissez les pièces justificatives.",
      "Przekaż dokumenty potwierdzające.",
      "Fornisci i documenti di supporto.",
    ],
    "where the workflow asks for evidence, and monitor its review status.": [
      "wenn der Ablauf Nachweise verlangt, und verfolgen Sie deren Prüfstatus.",
      "wanneer de workflow om bewijs vraagt, en volg de beoordelingsstatus.",
      "lorsque le processus demande des justificatifs, et suivez leur statut d’examen.",
      "gdy proces wymaga dowodów, i monitoruj status ich weryfikacji.",
      "quando il flusso richiede prove e monitora lo stato della revisione.",
    ],
    "Respond to approval steps.": [
      "Reagieren Sie auf Genehmigungsschritte.",
      "Reageer op goedkeuringsstappen.",
      "Répondez aux étapes d’approbation.",
      "Odpowiadaj na etapy zatwierdzania.",
      "Rispondi alle fasi di approvazione.",
    ],
    "If beneficiary approval is requested, review the details carefully and submit your decision through the available action.":
      [
        "Wenn die Zustimmung des Begünstigten angefordert wird, prüfen Sie die Angaben sorgfältig und geben Sie Ihre Entscheidung über die entsprechende Funktion ab.",
        "Als goedkeuring van de begunstigde wordt gevraagd, controleer dan zorgvuldig de gegevens en geef uw beslissing via de beschikbare actie door.",
        "Si l’approbation du bénéficiaire est demandée, examinez attentivement les détails et soumettez votre décision via l’action prévue.",
        "Jeśli wymagana jest zgoda beneficjenta, dokładnie sprawdź szczegóły i przekaż decyzję za pomocą dostępnej opcji.",
        "Se viene richiesta l’approvazione del beneficiario, esamina attentamente i dettagli e invia la decisione tramite l’azione disponibile.",
      ],
    "Track progress.": [
      "Verfolgen Sie den Fortschritt.",
      "Volg de voortgang.",
      "Suivez l’avancement.",
      "Śledź postępy.",
      "Monitora l’avanzamento.",
    ],
    "Check request status and Audit Log. A submitted request is not the same as an approved or executed transfer.":
      [
        "Prüfen Sie den Antragsstatus und das Prüfprotokoll. Ein eingereichter Antrag ist keine genehmigte oder ausgeführte Übertragung.",
        "Controleer de status van het verzoek en het auditlogboek. Een ingediend verzoek is niet hetzelfde als een goedgekeurde of uitgevoerde overdracht.",
        "Vérifiez le statut de la demande et le journal d’audit. Une demande soumise n’est pas un transfert approuvé ou exécuté.",
        "Sprawdź status wniosku i dziennik audytu. Złożony wniosek nie oznacza zatwierdzonego ani wykonanego przekazania.",
        "Controlla lo stato della richiesta e il registro di controllo. Una richiesta inviata non equivale a un trasferimento approvato o eseguito.",
      ],
    "Important: a beneficiary cannot change an owner's transfer rules or execute a transfer unless the system explicitly grants that action.":
      [
        "Wichtig: Ein Begünstigter kann die Übertragungsregeln des Eigentümers nicht ändern oder eine Übertragung ausführen, sofern das System dies nicht ausdrücklich erlaubt.",
        "Belangrijk: een begunstigde kan de overdrachtsregels van de eigenaar niet wijzigen of een overdracht uitvoeren, tenzij het systeem die bevoegdheid uitdrukkelijk verleent.",
        "Important : un bénéficiaire ne peut pas modifier les règles de transfert du propriétaire ni exécuter un transfert, sauf autorisation explicite du système.",
        "Ważne: beneficjent nie może zmieniać zasad przekazania właściciela ani wykonywać transferu, chyba że system wyraźnie na to zezwala.",
        "Importante: un beneficiario non può modificare le regole di trasferimento del proprietario né eseguire un trasferimento, salvo autorizzazione esplicita del sistema.",
      ],
    "Your workspace supports legal review of assigned assets and requests; it does not make you the asset owner.":
      [
        "Ihr Arbeitsbereich unterstützt die rechtliche Prüfung zugewiesener Vermögenswerte und Anträge; Sie werden dadurch nicht zum Eigentümer.",
        "Uw werkruimte ondersteunt juridische beoordeling van toegewezen bezittingen en verzoeken; u wordt daardoor niet de eigenaar.",
        "Votre espace permet l’examen juridique des actifs et demandes attribués ; il ne fait pas de vous le propriétaire des actifs.",
        "Twój obszar pracy umożliwia prawną weryfikację przypisanych aktywów i wniosków; nie czyni Cię ich właścicielem.",
        "Il tuo spazio consente la revisione legale dei beni e delle richieste assegnati, ma non ti rende proprietario dei beni.",
      ],
    "Open assigned work.": [
      "Öffnen Sie die zugewiesenen Vorgänge.",
      "Open toegewezen taken.",
      "Ouvrez les tâches qui vous sont attribuées.",
      "Otwórz przypisane zadania.",
      "Apri le attività assegnate.",
    ],
    "Check the assets, transfer rules, requests, and documents linked to your account.":
      [
        "Prüfen Sie die mit Ihrem Konto verknüpften Vermögenswerte, Übertragungsregeln, Anträge und Dokumente.",
        "Controleer de bezittingen, overdrachtsregels, verzoeken en documenten die aan uw account zijn gekoppeld.",
        "Consultez les actifs, règles de transfert, demandes et documents liés à votre compte.",
        "Sprawdź aktywa, zasady przekazania, wnioski i dokumenty powiązane z Twoim kontem.",
        "Controlla i beni, le regole di trasferimento, le richieste e i documenti collegati al tuo account.",
      ],
    "Review the rule conditions.": [
      "Prüfen Sie die Regelbedingungen.",
      "Bekijk de voorwaarden van de regel.",
      "Examinez les conditions de la règle.",
      "Sprawdź warunki reguły.",
      "Esamina le condizioni della regola.",
    ],
    "Identify whether lawyer verification is required and what evidence must be checked.":
      [
        "Stellen Sie fest, ob eine anwaltliche Prüfung erforderlich ist und welche Nachweise geprüft werden müssen.",
        "Bepaal of controle door een advocaat vereist is en welk bewijs moet worden gecontroleerd.",
        "Déterminez si une vérification par un avocat est requise et quelles pièces doivent être examinées.",
        "Ustal, czy wymagana jest weryfikacja prawnika i jakie dowody należy sprawdzić.",
        "Verifica se è richiesta la convalida dell’avvocato e quali prove devono essere controllate.",
      ],
    "Examine the request and documents.": [
      "Prüfen Sie den Antrag und die Dokumente.",
      "Onderzoek het verzoek en de documenten.",
      "Examinez la demande et les documents.",
      "Przeanalizuj wniosek i dokumenty.",
      "Esamina la richiesta e i documenti.",
    ],
    "Confirm that the submitted information is relevant and sufficient for the requested review.":
      [
        "Bestätigen Sie, dass die eingereichten Informationen für die angeforderte Prüfung relevant und ausreichend sind.",
        "Bevestig dat de ingediende informatie relevant en voldoende is voor de gevraagde beoordeling.",
        "Confirmez que les informations fournies sont pertinentes et suffisantes pour l’examen demandé.",
        "Potwierdź, że przekazane informacje są istotne i wystarczające do przeprowadzenia weryfikacji.",
        "Conferma che le informazioni inviate siano pertinenti e sufficienti per la revisione richiesta.",
      ],
    "Record your verification.": [
      "Dokumentieren Sie Ihre Prüfung.",
      "Leg uw verificatie vast.",
      "Enregistrez votre vérification.",
      "Zapisz wynik weryfikacji.",
      "Registra la verifica.",
    ],
    "Use the available lawyer review action and add a clear note. Do not mark a request verified without completing the review.":
      [
        "Verwenden Sie die verfügbare Funktion zur anwaltlichen Prüfung und fügen Sie eine klare Notiz hinzu. Markieren Sie einen Antrag erst nach abgeschlossener Prüfung als verifiziert.",
        "Gebruik de beschikbare actie voor juridische beoordeling en voeg een duidelijke notitie toe. Markeer een verzoek pas als geverifieerd nadat de beoordeling is afgerond.",
        "Utilisez l’action de vérification juridique disponible et ajoutez une note claire. Ne marquez pas une demande comme vérifiée avant d’avoir terminé l’examen.",
        "Użyj dostępnej opcji weryfikacji prawnej i dodaj jasną notatkę. Nie oznaczaj wniosku jako zweryfikowanego przed zakończeniem kontroli.",
        "Usa l’azione di revisione legale disponibile e aggiungi una nota chiara. Non contrassegnare una richiesta come verificata prima di aver completato la revisione.",
      ],
    "Track the outcome.": [
      "Verfolgen Sie das Ergebnis.",
      "Volg de uitkomst.",
      "Suivez le résultat.",
      "Sprawdź wynik.",
      "Monitora l’esito.",
    ],
    "Check whether the owner has completed their part and whether all required approvals are satisfied.":
      [
        "Prüfen Sie, ob der Eigentümer seinen Teil abgeschlossen hat und alle erforderlichen Genehmigungen vorliegen.",
        "Controleer of de eigenaar zijn deel heeft afgerond en of alle vereiste goedkeuringen zijn verkregen.",
        "Vérifiez si le propriétaire a terminé sa partie et si toutes les approbations requises ont été obtenues.",
        "Sprawdź, czy właściciel wykonał swoją część i czy uzyskano wszystkie wymagane zgody.",
        "Controlla se il proprietario ha completato la propria parte e se tutte le approvazioni richieste sono state ottenute.",
      ],
    "Keep an audit trail.": [
      "Sorgen Sie für einen Prüfpfad.",
      "Houd een controleerbaar logboek bij.",
      "Conservez une piste d’audit.",
      "Zachowuj ślad audytowy.",
      "Mantieni una traccia di controllo.",
    ],
    "Use the Audit Log to review recorded activity related to your assigned work.":
      [
        "Prüfen Sie im Prüfprotokoll die erfassten Aktivitäten zu Ihren zugewiesenen Vorgängen.",
        "Gebruik het auditlogboek om geregistreerde activiteiten over uw toegewezen werk te bekijken.",
        "Consultez le journal d’audit pour examiner les activités enregistrées concernant vos tâches attribuées.",
        "Korzystaj z dziennika audytu, aby przeglądać działania dotyczące przypisanych Ci zadań.",
        "Usa il registro di controllo per esaminare le attività registrate relative al lavoro assegnato.",
      ],
    "Important: lawyer verification is one control in the workflow. It does not replace owner authorization or beneficiary approval when those are required.":
      [
        "Wichtig: Die anwaltliche Prüfung ist eine Kontrollmaßnahme im Ablauf. Sie ersetzt weder die Genehmigung des Eigentümers noch die Zustimmung der Begünstigten, sofern diese erforderlich sind.",
        "Belangrijk: verificatie door een advocaat is één controle in het proces. Deze vervangt niet de toestemming van de eigenaar of de goedkeuring van begunstigden wanneer die vereist zijn.",
        "Important : la vérification par un avocat est un contrôle du processus. Elle ne remplace pas l’autorisation du propriétaire ni l’approbation du bénéficiaire lorsqu’elles sont requises.",
        "Ważne: weryfikacja prawnika jest jednym z zabezpieczeń procesu. Nie zastępuje zgody właściciela ani beneficjenta, jeśli są wymagane.",
        "Importante: la verifica dell’avvocato è un controllo del processo. Non sostituisce l’autorizzazione del proprietario o l’approvazione del beneficiario quando richieste.",
      ],
    "Role-specific summary of the information you are allowed to see.": [
      "Rollenbezogene Zusammenfassung der Informationen, die Sie sehen dürfen.",
      "Rolspecifiek overzicht van de informatie die u mag bekijken.",
      "Résumé des informations accessibles selon votre rôle.",
      "Podsumowanie informacji dostępnych dla Twojej roli.",
      "Riepilogo delle informazioni che puoi visualizzare in base al tuo ruolo.",
    ],
    Assets: ["Vermögenswerte", "Bezittingen", "Actifs", "Aktywa", "Beni"],
    "Asset records and permitted ownership or assignment details.": [
      "Vermögensdatensätze und zulässige Angaben zu Eigentum oder Zuweisung.",
      "Gegevens over bezittingen en toegestane eigendoms- of toewijzingsdetails.",
      "Registres des actifs et détails autorisés sur la propriété ou l’attribution.",
      "Rejestry aktywów oraz dozwolone informacje o własności lub przypisaniu.",
      "Registri dei beni e dettagli consentiti su proprietà o assegnazione.",
    ],
    "Conditions that must be met before a transfer can proceed.": [
      "Bedingungen, die vor einer Übertragung erfüllt sein müssen.",
      "Voorwaarden waaraan moet zijn voldaan voordat een overdracht kan plaatsvinden.",
      "Conditions à remplir avant qu’un transfert puisse avoir lieu.",
      "Warunki, które muszą zostać spełnione przed przekazaniem.",
      "Condizioni da soddisfare prima che il trasferimento possa procedere.",
    ],
    "Submission, review, approval, rejection, and execution tracking.": [
      "Verfolgung von Einreichung, Prüfung, Genehmigung, Ablehnung und Ausführung.",
      "Volg indiening, beoordeling, goedkeuring, afwijzing en uitvoering.",
      "Suivi de la soumission, de l’examen, de l’approbation, du rejet et de l’exécution.",
      "Śledzenie złożenia, weryfikacji, zatwierdzenia, odrzucenia i wykonania.",
      "Monitoraggio di invio, revisione, approvazione, rifiuto ed esecuzione.",
    ],
    "Supporting evidence and its review status.": [
      "Nachweise und deren Prüfstatus.",
      "Ondersteunend bewijs en de beoordelingsstatus.",
      "Pièces justificatives et leur statut d’examen.",
      "Dokumenty potwierdzające i status ich weryfikacji.",
      "Documenti di supporto e relativo stato di revisione.",
    ],
    "Recorded actions for accountability and traceability.": [
      "Erfasste Aktionen zur Rechenschaft und Nachverfolgbarkeit.",
      "Geregistreerde acties voor verantwoording en traceerbaarheid.",
      "Actions enregistrées pour assurer la responsabilité et la traçabilité.",
      "Zarejestrowane działania zapewniające rozliczalność i możliwość śledzenia.",
      "Azioni registrate per responsabilità e tracciabilità.",
    ],
    "Your account information, password, and sign-out controls.": [
      "Ihre Kontoinformationen, Ihr Passwort und die Abmeldeoptionen.",
      "Uw accountgegevens, wachtwoord en afmeldopties.",
      "Les informations de votre compte, votre mot de passe et les options de déconnexion.",
      "Informacje o koncie, hasło i opcje wylogowania.",
      "Informazioni dell’account, password e opzioni di disconnessione.",
    ],
    "Each asset has its own conditions. A transfer can proceed only after every required condition is satisfied.":
      [
        "Jeder Vermögenswert hat eigene Bedingungen. Eine Übertragung kann erst erfolgen, wenn alle erforderlichen Bedingungen erfüllt sind.",
        "Elke bezitting heeft eigen voorwaarden. Een overdracht kan pas doorgaan als aan alle vereiste voorwaarden is voldaan.",
        "Chaque actif a ses propres conditions. Le transfert ne peut avoir lieu que lorsque toutes les conditions requises sont remplies.",
        "Każde aktywo ma własne warunki. Transfer może nastąpić dopiero po spełnieniu wszystkich wymaganych warunków.",
        "Ogni bene ha condizioni specifiche. Il trasferimento può procedere solo dopo aver soddisfatto tutte le condizioni richieste.",
      ],
    "An eligible beneficiary requests the assigned share of an asset.": [
      "Ein berechtigter Begünstigter beantragt den zugewiesenen Anteil eines Vermögenswerts.",
      "Een bevoegde begunstigde vraagt het toegewezen aandeel van een bezitting aan.",
      "Un bénéficiaire admissible demande la part attribuée d’un actif.",
      "Uprawniony beneficjent składa wniosek o przydzielony udział w aktywie.",
      "Un beneficiario idoneo richiede la quota assegnata di un bene.",
    ],
    "The owner reviews the request and moves it into the review workflow.": [
      "Der Eigentümer prüft die Anfrage und leitet sie in den Prüfprozess weiter.",
      "De eigenaar beoordeelt het verzoek en zet het door naar de beoordelingsworkflow.",
      "Le propriétaire examine la demande et la fait passer dans le processus de vérification.",
      "Właściciel rozpatruje wniosek i przekazuje go do dalszej weryfikacji.",
      "Il proprietario esamina la richiesta e la inoltra al flusso di revisione.",
    ],
    "Required beneficiary approvals and the assigned lawyer's verification are recorded separately.":
      [
        "Erforderliche Genehmigungen der Begünstigten und die Prüfung des zugewiesenen Anwalts werden getrennt erfasst.",
        "Vereiste goedkeuringen van begunstigden en de verificatie door de toegewezen advocaat worden afzonderlijk vastgelegd.",
        "Les approbations requises des bénéficiaires et la vérification de l’avocat désigné sont enregistrées séparément.",
        "Wymagane zgody beneficjentów i weryfikacja przypisanego prawnika są rejestrowane oddzielnie.",
        "Le approvazioni richieste dei beneficiari e la verifica dell’avvocato assegnato vengono registrate separatamente.",
      ],
    "Required documents must be reviewed and any configured cooling-off period must finish.":
      [
        "Erforderliche Dokumente müssen geprüft werden und jede festgelegte Wartefrist muss ablaufen.",
        "Vereiste documenten moeten worden beoordeeld en een ingestelde bedenktijd moet zijn verstreken.",
        "Les documents requis doivent être examinés et tout délai de réflexion configuré doit être écoulé.",
        "Wymagane dokumenty muszą zostać sprawdzone, a ustawiony okres karencji musi upłynąć.",
        "I documenti richiesti devono essere esaminati e deve terminare l’eventuale periodo di attesa configurato.",
      ],
    "The transfer is executed only when all conditions configured for that asset are met.":
      [
        "Die Übertragung wird erst ausgeführt, wenn alle für diesen Vermögenswert festgelegten Bedingungen erfüllt sind.",
        "De overdracht wordt pas uitgevoerd wanneer aan alle ingestelde voorwaarden voor die bezitting is voldaan.",
        "Le transfert n’est exécuté que lorsque toutes les conditions définies pour cet actif sont remplies.",
        "Transfer jest wykonywany dopiero po spełnieniu wszystkich warunków określonych dla danego aktywa.",
        "Il trasferimento viene eseguito solo quando sono soddisfatte tutte le condizioni configurate per quel bene.",
      ],
    "A rule describes the conditions for a transfer. It does not itself transfer ownership or give anyone permission to bypass the request workflow.":
      [
        "Eine Regel beschreibt die Bedingungen einer Übertragung. Sie überträgt nicht selbst das Eigentum und erlaubt niemandem, den Anfrageprozess zu umgehen.",
        "Een regel beschrijft de voorwaarden voor een overdracht. De regel draagt zelf geen eigendom over en geeft niemand toestemming om de verzoekprocedure te omzeilen.",
        "Une règle décrit les conditions d’un transfert. Elle ne transfère pas elle-même la propriété et n’autorise personne à contourner le processus de demande.",
        "Reguła opisuje warunki transferu. Sama nie przenosi własności ani nie pozwala nikomu ominąć procedury wnioskowania.",
        "Una regola descrive le condizioni di un trasferimento. Non trasferisce di per sé la proprietà né autorizza nessuno ad aggirare la procedura di richiesta.",
      ],
    "Choose an asset you own or one assigned to your account to view its current conditions.":
      [
        "Wählen Sie einen Vermögenswert aus, der Ihnen gehört oder Ihrem Konto zugewiesen ist, um die aktuellen Bedingungen anzuzeigen.",
        "Kies een bezit dat van u is of aan uw account is toegewezen om de huidige voorwaarden te bekijken.",
        "Choisissez un actif dont vous êtes propriétaire ou qui est attribué à votre compte pour afficher ses conditions actuelles.",
        "Wybierz aktywo należące do Ciebie lub przypisane do konta, aby zobaczyć jego aktualne warunki.",
        "Scegli un bene di tua proprietà o assegnato al tuo account per visualizzarne le condizioni attuali.",
      ],
    "Loading your assets…": [
      "Vermögenswerte werden geladen…",
      "Uw bezittingen worden geladen…",
      "Chargement de vos actifs…",
      "Ładowanie Twoich aktywów…",
      "Caricamento dei tuoi beni…",
    ],
    "Loading assets assigned to your account…": [
      "Ihrem Konto zugewiesene Vermögenswerte werden geladen…",
      "Bezig met laden van bezittingen die aan uw account zijn toegewezen…",
      "Chargement des actifs attribués à votre compte…",
      "Ładowanie aktywów przypisanych do Twojego konta…",
      "Caricamento dei beni assegnati al tuo account…",
    ],
    "Owners can edit these settings. Beneficiaries and lawyers can only view them.":
      [
        "Eigentümer können diese Einstellungen bearbeiten. Begünstigte und Anwälte können sie nur ansehen.",
        "Eigenaren kunnen deze instellingen bewerken. Begunstigden en advocaten kunnen ze alleen bekijken.",
        "Les propriétaires peuvent modifier ces paramètres. Les bénéficiaires et les avocats peuvent uniquement les consulter.",
        "Właściciele mogą edytować te ustawienia. Beneficjenci i prawnicy mogą je tylko wyświetlać.",
        "I proprietari possono modificare queste impostazioni. Beneficiari e avvocati possono solo visualizzarle.",
      ],
    "The beneficiary decision must be recorded before execution.": [
      "Die Entscheidung des Begünstigten muss vor der Ausführung erfasst werden.",
      "De beslissing van de begunstigde moet vóór uitvoering worden vastgelegd.",
      "La décision du bénéficiaire doit être enregistrée avant l’exécution.",
      "Decyzja beneficjenta musi zostać zapisana przed wykonaniem transferu.",
      "La decisione del beneficiario deve essere registrata prima dell’esecuzione.",
    ],
    "Each eligible co-beneficiary gives an independent decision. The requester cannot approve their own request.":
      [
        "Jeder berechtigte Mitbegünstigte trifft eine unabhängige Entscheidung. Der Antragsteller kann den eigenen Antrag nicht genehmigen.",
        "Elke in aanmerking komende medebegunstigde neemt een onafhankelijke beslissing. De aanvrager kan het eigen verzoek niet goedkeuren.",
        "Chaque co-bénéficiaire admissible prend une décision indépendante. Le demandeur ne peut pas approuver sa propre demande.",
        "Każdy uprawniony współbeneficjent podejmuje niezależną decyzję. Wnioskodawca nie może zatwierdzić własnego wniosku.",
        "Ogni co-beneficiario idoneo prende una decisione indipendente. Il richiedente non può approvare la propria richiesta.",
      ],
    "The lawyer independently reviews the request and required evidence.": [
      "Der Anwalt prüft den Antrag und die erforderlichen Nachweise unabhängig.",
      "De advocaat beoordeelt het verzoek en het vereiste bewijs onafhankelijk.",
      "L’avocat examine indépendamment la demande et les justificatifs requis.",
      "Prawnik niezależnie weryfikuje wniosek i wymagane dowody.",
      "L’avvocato esamina in modo indipendente la richiesta e le prove necessarie.",
    ],
    "Administrator execution approval is required": [
      "Die Ausführungsfreigabe durch den Administrator ist erforderlich",
      "Goedkeuring van de uitvoering door de beheerder is vereist",
      "L’approbation de l’exécution par l’administrateur est requise",
      "Wymagana jest zgoda administratora na wykonanie",
      "È richiesta l’approvazione dell’esecuzione da parte dell’amministratore",
    ],
    "An administrator must authorize the final execution after the other checks pass.":
      [
        "Ein Administrator muss die endgültige Ausführung genehmigen, nachdem die übrigen Prüfungen bestanden wurden.",
        "Een beheerder moet de definitieve uitvoering autoriseren nadat de overige controles zijn geslaagd.",
        "Un administrateur doit autoriser l’exécution finale une fois les autres contrôles validés.",
        "Administrator musi zatwierdzić ostateczne wykonanie po pomyślnym przejściu pozostałych kontroli.",
        "Un amministratore deve autorizzare l’esecuzione finale dopo il superamento degli altri controlli.",
      ],
    "A death certificate must be attached and verified when this condition applies.":
      [
        "Wenn diese Bedingung gilt, muss eine Sterbeurkunde beigefügt und geprüft werden.",
        "Wanneer deze voorwaarde van toepassing is, moet een overlijdensakte worden bijgevoegd en gecontroleerd.",
        "Lorsqu’elle s’applique, un certificat de décès doit être joint et vérifié.",
        "Jeśli ten warunek ma zastosowanie, należy dołączyć akt zgonu i go zweryfikować.",
        "Quando questa condizione si applica, è necessario allegare e verificare un certificato di morte.",
      ],
    "An identity document must be attached and verified.": [
      "Ein Identitätsdokument muss beigefügt und geprüft werden.",
      "Een identiteitsbewijs moet worden bijgevoegd en gecontroleerd.",
      "Une pièce d’identité doit être jointe et vérifiée.",
      "Należy dołączyć dokument tożsamości i go zweryfikować.",
      "È necessario allegare e verificare un documento d’identità.",
    ],
    "A transfer cannot be executed until this number of days has passed after the required approval stage.":
      [
        "Die Übertragung kann erst ausgeführt werden, wenn diese Anzahl von Tagen nach der erforderlichen Genehmigungsphase vergangen ist.",
        "Een overdracht kan pas worden uitgevoerd nadat dit aantal dagen na de vereiste goedkeuringsfase is verstreken.",
        "Le transfert ne peut être exécuté qu’après l’écoulement de ce nombre de jours suivant l’étape d’approbation requise.",
        "Transferu nie można wykonać, dopóki nie upłynie wskazana liczba dni od wymaganej fazy zatwierdzenia.",
        "Il trasferimento non può essere eseguito finché non è trascorso questo numero di giorni dalla fase di approvazione richiesta.",
      ],
    "Select an asset to see its transfer conditions.": [
      "Wählen Sie einen Vermögenswert aus, um seine Übertragungsbedingungen anzuzeigen.",
      "Selecteer een bezit om de overdrachtsvoorwaarden te bekijken.",
      "Sélectionnez un actif pour voir ses conditions de transfert.",
      "Wybierz aktywo, aby zobaczyć warunki jego przekazania.",
      "Seleziona un bene per visualizzarne le condizioni di trasferimento.",
    ],
    "Create an invitation for a lawyer who should review requests for your assets.":
      [
        "Erstellen Sie eine Einladung für einen Anwalt, der Anträge zu Ihren Vermögenswerten prüfen soll.",
        "Maak een uitnodiging aan voor een advocaat die verzoeken over uw bezittingen moet beoordelen.",
        "Créez une invitation pour un avocat chargé d’examiner les demandes concernant vos actifs.",
        "Utwórz zaproszenie dla prawnika, który ma weryfikować wnioski dotyczące Twoich aktywów.",
        "Crea un invito per un avvocato che dovrà esaminare le richieste relative ai tuoi beni.",
      ],
    "Lawyer full name": [
      "Vollständiger Name des Anwalts",
      "Volledige naam van de advocaat",
      "Nom complet de l’avocat",
      "Imię i nazwisko prawnika",
      "Nome completo dell’avvocato",
    ],
    "Lawyer email": [
      "E-Mail des Anwalts",
      "E-mailadres advocaat",
      "E-mail de l’avocat",
      "E-mail prawnika",
      "Email dell’avvocato",
    ],
    "Lawyer activation token": [
      "Aktivierungstoken des Anwalts",
      "Activeringstoken voor advocaat",
      "Jeton d’activation de l’avocat",
      "Token aktywacyjny prawnika",
      "Token di attivazione dell’avvocato",
    ],
    "Share this token securely. It expires in 24 hours.": [
      "Teilen Sie dieses Token sicher. Es läuft nach 24 Stunden ab.",
      "Deel deze token veilig. Deze verloopt na 24 uur.",
      "Partagez ce jeton en toute sécurité. Il expire dans 24 heures.",
      "Udostępnij ten token w bezpieczny sposób. Wygaśnie po 24 godzinach.",
      "Condividi questo token in modo sicuro. Scade dopo 24 ore.",
    ],
    "Copy token": [
      "Token kopieren",
      "Token kopiëren",
      "Copier le jeton",
      "Kopiuj token",
      "Copia token",
    ],
    "LEGAL ASSIGNMENT": [
      "RECHTLICHE ZUWEISUNG",
      "JURIDISCHE TOEWIJZING",
      "ATTRIBUTION JURIDIQUE",
      "PRZYPISANIE PRAWNE",
      "ASSEGNAZIONE LEGALE",
    ],
    "Available lawyers": [
      "Verfügbare Anwälte",
      "Beschikbare advocaten",
      "Avocats disponibles",
      "Dostępni prawnicy",
      "Avvocati disponibili",
    ],
    "Assign lawyer": [
      "Anwalt zuweisen",
      "Advocaat toewijzen",
      "Attribuer un avocat",
      "Przypisz prawnika",
      "Assegna avvocato",
    ],
    "LEGACY © 2026 — Digital Inheritance Management": [
      "LEGACY © 2026 — Verwaltung digitaler Erbschaften",
      "LEGACY © 2026 — Beheer van digitale nalatenschappen",
      "LEGACY © 2026 — Gestion de l’héritage numérique",
      "LEGACY © 2026 — Zarządzanie dziedzictwem cyfrowym",
      "LEGACY © 2026 — Gestione dell’eredità digitale",
    ],
    Light: ["Hell", "Licht", "Clair", "Jasny", "Chiaro"],
    Dark: ["Dunkel", "Donker", "Sombre", "Ciemny", "Scuro"],
    "Switch to light theme": [
      "Zum hellen Design wechseln",
      "Overschakelen naar licht thema",
      "Passer au thème clair",
      "Przełącz na jasny motyw",
      "Passa al tema chiaro",
    ],
    "Switch to dark theme": [
      "Zum dunklen Design wechseln",
      "Overschakelen naar donker thema",
      "Passer au thème sombre",
      "Przełącz na ciemny motyw",
      "Passa al tema scuro",
    ],
  });

  // متن‌های باقی‌مانده در صفحه‌های اصلی، مدیریت، مدارک و گواهی هم در این بخش تکمیل شده‌اند.
  // متن‌های ثابت برای هر هشت زبان ترجمه شده‌اند؛ اطلاعات شخصی مثل نام و ایمیل ترجمه نمی‌شوند.
  // Adds more phrases to legacyThreePhrases (fa, ar, es).
  Object.assign(legacyThreePhrases, {
    "Ownership Transfer Certificate | LEGACY": [
      "گواهی انتقال مالکیت | LEGACY",
      "شهادة نقل الملكية | LEGACY",
      "Certificado de transferencia de propiedad | LEGACY",
    ],
    "LEGACY · DIGITAL OWNERSHIP RECORD": [
      "LEGACY · سند دیجیتال مالکیت",
      "LEGACY · سجل الملكية الرقمي",
      "LEGACY · REGISTRO DIGITAL DE PROPIEDAD",
    ],
    "OWNERSHIP TRANSFER CERTIFICATE": [
      "گواهی انتقال مالکیت",
      "شهادة نقل الملكية",
      "CERTIFICADO DE TRANSFERENCIA DE PROPIEDAD",
    ],
    "Loading certificate…": [
      "در حال بارگذاری گواهی…",
      "جارٍ تحميل الشهادة…",
      "Cargando certificado…",
    ],
    "Integrity fingerprint (SHA-256)": [
      "اثر انگشت یکپارچگی (SHA-256)",
      "بصمة سلامة البيانات (SHA-256)",
      "Huella de integridad (SHA-256)",
    ],
    "This certificate records the transfer recorded in the LEGACY application. The hash can be used to detect changes to the certificate record; it is not a government-issued title or a substitute for legal registration.":
      [
        "این گواهی انتقال ثبت‌شده در برنامه LEGACY را مستند می‌کند. هش برای شناسایی تغییرات در سابقه گواهی به کار می‌رود؛ این سند، سند مالکیت صادرشده از سوی دولت نیست و جایگزین ثبت قانونی نمی‌شود.",
        "تسجل هذه الشهادة عملية النقل المسجلة في تطبيق LEGACY. ويمكن استخدام قيمة التجزئة لاكتشاف التغييرات في سجل الشهادة؛ لكنها ليست سند ملكية صادرًا عن جهة حكومية ولا بديلًا عن التسجيل القانوني.",
        "Este certificado registra la transferencia anotada en LEGACY. El hash permite detectar cambios en el registro del certificado; no es un título emitido por el gobierno ni sustituye el registro legal.",
      ],
    "Create Transfer Rule | LEGACY": [
      "ایجاد قانون انتقال | LEGACY",
      "إنشاء قاعدة نقل | LEGACY",
      "Crear regla de transferencia | LEGACY",
    ],
    "Create Transfer Rule": [
      "ایجاد قانون انتقال",
      "إنشاء قاعدة نقل",
      "Crear regla de transferencia",
    ],
    "NEW TRANSFER RULE": [
      "قانون انتقال جدید",
      "قاعدة نقل جديدة",
      "NUEVA REGLA DE TRANSFERENCIA",
    ],
    "Configure Your Transfer": [
      "انتقال خود را پیکربندی کنید",
      "اضبط عملية النقل",
      "Configura tu transferencia",
    ],
    "Define how and when your assets should be transferred to your beneficiaries.":
      [
        "مشخص کنید دارایی‌های شما چگونه و چه زمانی باید به وارثانتان منتقل شوند.",
        "حدد كيف ومتى ينبغي نقل أصولك إلى المستفيدين.",
        "Define cómo y cuándo deben transferirse tus activos a tus beneficiarios.",
      ],
    Asset: ["دارایی", "الأصل", "Activo"],
    Conditions: ["شرایط", "الشروط", "Condiciones"],
    "Approval Flow": ["روند تأیید", "مسار الموافقة", "Flujo de aprobación"],
    Review: ["بررسی", "مراجعة", "Revisión"],
    "Select Your Asset": [
      "دارایی خود را انتخاب کنید",
      "اختر أصلك",
      "Selecciona tu activo",
    ],
    "Choose the asset for which you want to create a new transfer rule.": [
      "دارایی‌ای را انتخاب کنید که می‌خواهید برای آن قانون انتقال جدیدی ایجاد کنید.",
      "اختر الأصل الذي تريد إنشاء قاعدة نقل جديدة له.",
      "Elige el activo para el que deseas crear una nueva regla de transferencia.",
    ],
    "House, apartment or property": [
      "خانه، آپارتمان یا ملک",
      "منزل أو شقة أو عقار",
      "Casa, apartamento o inmueble",
    ],
    "Car or other vehicles": [
      "خودرو یا وسایل نقلیه دیگر",
      "سيارة أو مركبات أخرى",
      "Coche u otros vehículos",
    ],
    "Financial Assets": [
      "دارایی‌های مالی",
      "الأصول المالية",
      "Activos financieros",
    ],
    "Bank accounts and investments": [
      "حساب‌های بانکی و سرمایه‌گذاری‌ها",
      "الحسابات المصرفية والاستثمارات",
      "Cuentas bancarias e inversiones",
    ],
    "← Back": ["← بازگشت", "← رجوع", "← Volver"],
    "Next Step →": ["مرحله بعد →", "الخطوة التالية →", "Siguiente paso →"],
    "LEGACY ©️ 2026 — Digital Inheritance Management": [
      "LEGACY ©️ ۲۰۲۶ — مدیریت میراث دیجیتال",
      "LEGACY ©️ ٢٠٢٦ — إدارة الميراث الرقمي",
      "LEGACY ©️ 2026 — Gestión de herencias digitales",
    ],
    "Administrator Profile | LEGACY": [
      "پروفایل مدیر سامانه | LEGACY",
      "ملف المسؤول | LEGACY",
      "Perfil del administrador | LEGACY",
    ],
    "ACCOUNT DETAILS": [
      "جزئیات حساب",
      "تفاصيل الحساب",
      "DETALLES DE LA CUENTA",
    ],
    "EDIT PERSONAL INFORMATION": [
      "ویرایش اطلاعات شخصی",
      "تعديل المعلومات الشخصية",
      "EDITAR INFORMACIÓN PERSONAL",
    ],
    "CHANGE PASSWORD": [
      "تغییر رمز عبور",
      "تغيير كلمة المرور",
      "CAMBIAR CONTRASEÑA",
    ],
    "SIGN OUT": ["خروج از حساب", "تسجيل الخروج", "CERRAR SESIÓN"],
    "Beneficiaries | LEGACY": [
      "وارثان | LEGACY",
      "المستفيدون | LEGACY",
      "Beneficiarios | LEGACY",
    ],
    "YOUR INHERITANCE NETWORK": [
      "شبکه وارثان شما",
      "شبكة المستفيدين الخاصة بك",
      "TU RED DE HERENCIA",
    ],
    "REGISTERED BENEFICIARIES": [
      "وارثان ثبت‌شده",
      "المستفيدون المسجلون",
      "BENEFICIARIOS REGISTRADOS",
    ],
    "Add Beneficiary": ["افزودن وارث", "إضافة مستفيد", "Añadir beneficiario"],
    "Beneficiary activation token": [
      "توکن فعال‌سازی وارث",
      "رمز تفعيل المستفيد",
      "Token de activación del beneficiario",
    ],
    "Share this token securely with the beneficiary. It expires in 24 hours.": [
      "این توکن را به‌صورت امن با وارث به اشتراک بگذارید. پس از ۲۴ ساعت منقضی می‌شود.",
      "شارك هذا الرمز مع المستفيد بأمان. تنتهي صلاحيته خلال ٢٤ ساعة.",
      "Comparte este token de forma segura con el beneficiario. Caduca en 24 horas.",
    ],
    "Copy Token": ["کپی توکن", "نسخ الرمز", "Copiar token"],
    Email: ["ایمیل", "البريد الإلكتروني", "Correo electrónico"],
    "Activate Account | LEGACY": [
      "فعال‌سازی حساب | LEGACY",
      "تفعيل الحساب | LEGACY",
      "Activar cuenta | LEGACY",
    ],
    "SECURE INVITATION": ["دعوت‌نامه امن", "دعوة آمنة", "INVITACIÓN SEGURA"],
    "Enter the invitation token shared with you and choose a password.": [
      "توکن دعوت‌نامه‌ای را که با شما به اشتراک گذاشته شده وارد کنید و یک رمز عبور انتخاب کنید.",
      "أدخل رمز الدعوة الذي تمت مشاركته معك واختر كلمة مرور.",
      "Introduce el token de invitación que te han compartido y elige una contraseña.",
    ],
    "LEGACY. Protect what matters. Plan what comes next.": [
      "LEGACY. از آنچه مهم است محافظت کنید و برای آینده برنامه‌ریزی کنید.",
      "LEGACY. احمِ ما يهمك وخطط لما هو قادم.",
      "LEGACY. Protege lo que importa. Planifica lo que viene.",
    ],
    "Audit Log | LEGACY": [
      "گزارش رویدادها | LEGACY",
      "سجل التدقيق | LEGACY",
      "Registro de auditoría | LEGACY",
    ],
    "LEGACY WORKSPACE": [
      "فضای کاری LEGACY",
      "مساحة عمل LEGACY",
      "ESPACIO DE TRABAJO LEGACY",
    ],
    "A chronological record of actions performed in your LEGACY workspace.": [
      "سوابق زمان‌بندی‌شده اقداماتی که در فضای کاری LEGACY شما انجام شده‌اند.",
      "سجل زمني للإجراءات التي نُفذت في مساحة عملك على LEGACY.",
      "Registro cronológico de las acciones realizadas en tu espacio de trabajo LEGACY.",
    ],
    "No activity has been recorded yet.": [
      "هنوز فعالیتی ثبت نشده است.",
      "لم يتم تسجيل أي نشاط بعد.",
      "Todavía no se ha registrado ninguna actividad.",
    ],
    "System Audit Log | LEGACY": [
      "گزارش رویدادهای سیستم | LEGACY",
      "سجل تدقيق النظام | LEGACY",
      "Registro de auditoría del sistema | LEGACY",
    ],
    "A chronological record of actions across the entire LEGACY platform.": [
      "سوابق زمان‌بندی‌شده اقدامات در سراسر پلتفرم LEGACY.",
      "سجل زمني للإجراءات عبر منصة LEGACY بالكامل.",
      "Registro cronológico de las acciones realizadas en toda la plataforma LEGACY.",
    ],
    "Administrator | LEGACY": [
      "مدیر سامانه | LEGACY",
      "المسؤول | LEGACY",
      "Administrador | LEGACY",
    ],
    "SYSTEM CONTROL · ADMINISTRATOR": [
      "کنترل سیستم · مدیر سامانه",
      "التحكم بالنظام · المسؤول",
      "CONTROL DEL SISTEMA · ADMINISTRADOR",
    ],
    "A separate system-control workspace. You do not act as an owner, beneficiary, or lawyer.":
      [
        "این یک فضای کاری جداگانه برای کنترل سیستم است. شما در این بخش به‌عنوان مالک، وارث یا وکیل فعالیت نمی‌کنید.",
        "هذه مساحة منفصلة للتحكم بالنظام. أنت لا تعمل هنا بصفتك مالكًا أو مستفيدًا أو محاميًا.",
        "Este es un espacio independiente de control del sistema. Aquí no actúas como propietario, beneficiario ni abogado.",
      ],
    "Loading system data...": [
      "در حال بارگذاری داده‌های سیستم...",
      "جارٍ تحميل بيانات النظام...",
      "Cargando datos del sistema...",
    ],
    Lawyers: ["وکلاء", "المحامون", "Abogados"],
    "Registered assets": [
      "دارایی‌های ثبت‌شده",
      "الأصول المسجلة",
      "Activos registrados",
    ],
    "Latest 100 accounts": [
      "۱۰۰ حساب اخیر",
      "أحدث ١٠٠ حساب",
      "Últimas 100 cuentas",
    ],
    ID: ["شناسه", "المعرّف", "ID"],
    Name: ["نام", "الاسم", "Nombre"],
    Role: ["نقش", "الدور", "Función"],
    Created: ["ایجادشده", "تاريخ الإنشاء", "Creado"],
    "Read-only system view": [
      "نمایش فقط‌خواندنی سیستم",
      "عرض النظام للقراءة فقط",
      "Vista del sistema de solo lectura",
    ],
    Type: ["نوع", "النوع", "Tipo"],
    Owner: ["مالک", "المالك", "Propietario"],
    "Recent requests": [
      "درخواست‌های اخیر",
      "الطلبات الأخيرة",
      "Solicitudes recientes",
    ],
    "Latest 100 requests": [
      "۱۰۰ درخواست اخیر",
      "أحدث ١٠٠ طلب",
      "Últimas 100 solicitudes",
    ],
    "Lawyer verification": [
      "بررسی وکیل",
      "تحقق المحامي",
      "Verificación del abogado",
    ],
    "Recent audit activity": [
      "فعالیت‌های اخیر گزارش رویدادها",
      "نشاط التدقيق الأخير",
      "Actividad reciente de auditoría",
    ],
    "Open full audit log": [
      "باز کردن گزارش کامل رویدادها",
      "فتح سجل التدقيق الكامل",
      "Abrir el registro de auditoría completo",
    ],
    When: ["زمان", "متى", "Cuándo"],
    "Dashboard | LEGACY": [
      "داشبورد | LEGACY",
      "لوحة التحكم | LEGACY",
      "Panel | LEGACY",
    ],
    "My profile": ["پروفایل من", "ملفي الشخصي", "Mi perfil"],
    "Loading…": ["در حال بارگذاری…", "جارٍ التحميل…", "Cargando…"],
    "Loading your account information…": [
      "در حال بارگذاری اطلاعات حساب شما…",
      "جارٍ تحميل معلومات حسابك…",
      "Cargando la información de tu cuenta…",
    ],
    "People assigned to your assets": [
      "افراد تخصیص‌یافته به دارایی‌های شما",
      "الأشخاص المعينون لأصولك",
      "Personas asignadas a tus activos",
    ],
    "Transfer requests in your workspace": [
      "درخواست‌های انتقال در فضای کاری شما",
      "طلبات النقل في مساحة عملك",
      "Solicitudes de transferencia en tu espacio de trabajo",
    ],
    "Based only on assets you can access": [
      "فقط بر اساس دارایی‌هایی که به آن‌ها دسترسی دارید",
      "استنادًا إلى الأصول التي يمكنك الوصول إليها فقط",
      "Basado únicamente en los activos a los que tienes acceso",
    ],
    "Use the navigation to access the assets, requests, documents, and transfer conditions available to your role.":
      [
        "برای دسترسی به دارایی‌ها، درخواست‌ها، اسناد و شرایط انتقال مجاز برای نقش خود از منو استفاده کنید.",
        "استخدم قائمة التنقل للوصول إلى الأصول والطلبات والمستندات وشروط النقل المتاحة لدورك.",
        "Usa la navegación para acceder a los activos, solicitudes, documentos y condiciones de transferencia disponibles para tu función.",
      ],
    "This page is connected to your authenticated LEGACY account. The information shown is loaded from your account session and permitted records.":
      [
        "این صفحه به حساب احراز هویت‌شده LEGACY شما متصل است. اطلاعات نمایش‌داده‌شده از نشست حساب و سوابق مجاز شما بارگذاری می‌شوند.",
        "هذه الصفحة مرتبطة بحساب LEGACY الذي تم التحقق من هويته. تُحمّل المعلومات المعروضة من جلسة حسابك والسجلات المسموح بها.",
        "Esta página está conectada a tu cuenta autenticada de LEGACY. La información mostrada procede de tu sesión y de los registros permitidos.",
      ],
    "Assets | LEGACY": [
      "دارایی‌ها | LEGACY",
      "الأصول | LEGACY",
      "Activos | LEGACY",
    ],
    "Secure Workspace": [
      "فضای کاری امن",
      "مساحة عمل آمنة",
      "Espacio de trabajo seguro",
    ],
    "Register assets, monitor their estimated value, and organize their inheritance distribution.":
      [
        "دارایی‌ها را ثبت کنید، ارزش تخمینی آن‌ها را زیر نظر بگیرید و توزیع ارث را سامان دهید.",
        "سجّل الأصول وتابع قيمتها التقديرية ونظّم توزيع الميراث.",
        "Registra activos, supervisa su valor estimado y organiza su distribución hereditaria.",
      ],
    "Select an asset and decide how its shares are distributed among your beneficiaries.":
      [
        "یک دارایی انتخاب کنید و نحوه توزیع سهم آن میان وارثان را مشخص کنید.",
        "اختر أصلًا وحدد كيفية توزيع حصصه على المستفيدين.",
        "Selecciona un activo y decide cómo se distribuyen sus partes entre los beneficiarios.",
      ],
    "Estimated Value": ["ارزش تخمینی", "القيمة التقديرية", "Valor estimado"],
    "My Profile | LEGACY": [
      "پروفایل من | LEGACY",
      "ملفي الشخصي | LEGACY",
      "Mi perfil | LEGACY",
    ],
    "ACCOUNT SETTINGS": [
      "تنظیمات حساب",
      "إعدادات الحساب",
      "CONFIGURACIÓN DE LA CUENTA",
    ],
    "Requests | LEGACY": [
      "درخواست‌ها | LEGACY",
      "الطلبات | LEGACY",
      "Solicitudes | LEGACY",
    ],
    ACCOUNT: ["حساب", "الحساب", "CUENTA"],
    "Total Requests": [
      "مجموع درخواست‌ها",
      "إجمالي الطلبات",
      "Total de solicitudes",
    ],
    "All submitted requests": [
      "همه درخواست‌های ثبت‌شده",
      "جميع الطلبات المقدمة",
      "Todas las solicitudes enviadas",
    ],
    "Awaiting review": [
      "در انتظار بررسی",
      "بانتظار المراجعة",
      "Pendiente de revisión",
    ],
    "Approved requests": [
      "درخواست‌های تأییدشده",
      "الطلبات الموافق عليها",
      "Solicitudes aprobadas",
    ],
    "Rejected requests": [
      "درخواست‌های ردشده",
      "الطلبات المرفوضة",
      "Solicitudes rechazadas",
    ],
    Request: ["درخواست", "الطلب", "Solicitud"],
    "Loading requests...": [
      "در حال بارگذاری درخواست‌ها...",
      "جارٍ تحميل الطلبات...",
      "Cargando solicitudes...",
    ],
    "Login | LEGACY": [
      "ورود | LEGACY",
      "تسجيل الدخول | LEGACY",
      "Iniciar sesión | LEGACY",
    ],
    "Documents | LEGACY": [
      "اسناد | LEGACY",
      "المستندات | LEGACY",
      "Documentos | LEGACY",
    ],
    "Keep a structured record of documents connected to your digital and physical assets.":
      [
        "سوابق منظمی از اسناد مرتبط با دارایی‌های دیجیتال و فیزیکی خود نگهداری کنید.",
        "احتفظ بسجل منظم للمستندات المرتبطة بأصولك الرقمية والمادية.",
        "Mantén un registro organizado de los documentos relacionados con tus activos digitales y físicos.",
      ],
    "Save its details and, if available, a secure reference link.": [
      "جزئیات آن و در صورت وجود، یک پیوند مرجع امن را ذخیره کنید.",
      "احفظ تفاصيله، وأضف رابطًا مرجعيًا آمنًا إن توفر.",
      "Guarda sus detalles y, si está disponible, un enlace de referencia seguro.",
    ],
    Supporting: ["مدرک پشتیبان", "مستند داعم", "Justificante"],
    "Death Certificate": [
      "گواهی فوت",
      "شهادة الوفاة",
      "Certificado de defunción",
    ],
    "Related request ID (for beneficiary supporting documents)": [
      "شناسه درخواست مرتبط (برای مدارک پشتیبان وارث)",
      "معرّف الطلب المرتبط (لمستندات المستفيد الداعمة)",
      "ID de solicitud relacionada (para documentos justificativos del beneficiario)",
    ],
    "Upload file (PDF, JPG or PNG; maximum 5 MB)": [
      "بارگذاری فایل (PDF، JPG یا PNG؛ حداکثر ۵ مگابایت)",
      "تحميل ملف (PDF أو JPG أو PNG؛ بحد أقصى ٥ ميغابايت)",
      "Subir archivo (PDF, JPG o PNG; máximo 5 MB)",
    ],
    "External document link (optional, metadata records only)": [
      "پیوند خارجی سند (اختیاری؛ فقط برای ثبت فراداده)",
      "رابط خارجي للمستند (اختياري، لتسجيل البيانات الوصفية فقط)",
      "Enlace externo del documento (opcional; solo registra metadatos)",
    ],
    "Save / Upload Document": [
      "ذخیره / بارگذاری سند",
      "حفظ / تحميل المستند",
      "Guardar / subir documento",
    ],
    "No document records yet. Add your first record.": [
      "هنوز سندی ثبت نشده است. اولین سند خود را اضافه کنید.",
      "لا توجد سجلات مستندات بعد. أضف سجلك الأول.",
      "Aún no hay documentos registrados. Añade el primero.",
    ],
  });

  // Adds more phrases to localizedPhrases (de, nl, fr, pl, it).
  Object.assign(localizedPhrases, {
    "Ownership Transfer Certificate | LEGACY": [
      "Eigentumsübertragungszertifikat | LEGACY",
      "Certificaat van eigendomsoverdracht | LEGACY",
      "Certificat de transfert de propriété | LEGACY",
      "Certyfikat przeniesienia własności | LEGACY",
      "Certificato di trasferimento della proprietà | LEGACY",
    ],
    "LEGACY · DIGITAL OWNERSHIP RECORD": [
      "LEGACY · DIGITALE EIGENTUMSAUFZEICHNUNG",
      "LEGACY · DIGITAAL EIGENDOMSREGISTER",
      "LEGACY · REGISTRE NUMÉRIQUE DE PROPRIÉTÉ",
      "LEGACY · CYFROWY REJESTR WŁASNOŚCI",
      "LEGACY · REGISTRO DIGITALE DI PROPRIETÀ",
    ],
    "Administrator Profile | LEGACY": [
      "Administratorprofil | LEGACY",
      "Beheerdersprofiel | LEGACY",
      "Profil administrateur | LEGACY",
      "Profil administratora | LEGACY",
      "Profilo amministratore | LEGACY",
    ],
    "ACCOUNT DETAILS": [
      "KONTODATEN",
      "ACCOUNTGEGEVENS",
      "DÉTAILS DU COMPTE",
      "SZCZEGÓŁY KONTA",
      "DETTAGLI ACCOUNT",
    ],
    "EDIT PERSONAL INFORMATION": [
      "PERSÖNLICHE DATEN BEARBEITEN",
      "PERSOONLIJKE GEGEVENS BEWERKEN",
      "MODIFIER LES INFORMATIONS PERSONNELLES",
      "EDYTUJ DANE OSOBOWE",
      "MODIFICA INFORMAZIONI PERSONALI",
    ],
    "CHANGE PASSWORD": [
      "PASSWORT ÄNDERN",
      "WACHTWOORD WIJZIGEN",
      "CHANGER LE MOT DE PASSE",
      "ZMIEŃ HASŁO",
      "CAMBIA PASSWORD",
    ],
    "SIGN OUT": [
      "ABMELDEN",
      "UITLOGGEN",
      "SE DÉCONNECTER",
      "WYLOGUJ SIĘ",
      "ESCI",
    ],
    "Beneficiaries | LEGACY": [
      "Begünstigte | LEGACY",
      "Begunstigden | LEGACY",
      "Bénéficiaires | LEGACY",
      "Beneficjenci | LEGACY",
      "Beneficiari | LEGACY",
    ],
    "YOUR INHERITANCE NETWORK": [
      "IHR ERBSCHAFTSNETZWERK",
      "UW NALATENSCHAPSNETWERK",
      "VOTRE RÉSEAU DE SUCCESSION",
      "TWOJA SIEĆ DZIEDZICZENIA",
      "LA TUA RETE EREDITARIA",
    ],
    "REGISTERED BENEFICIARIES": [
      "REGISTRIERTE BEGÜNSTIGTE",
      "GEREGISTREERDE BEGUNSTIGDEN",
      "BÉNÉFICIAIRES ENREGISTRÉS",
      "ZAREJESTROWANI BENEFICJENCI",
      "BENEFICIARI REGISTRATI",
    ],
    "Add Beneficiary": [
      "Begünstigten hinzufügen",
      "Begunstigde toevoegen",
      "Ajouter un bénéficiaire",
      "Dodaj beneficjenta",
      "Aggiungi beneficiario",
    ],
    "Beneficiary activation token": [
      "Aktivierungstoken des Begünstigten",
      "Activeringstoken voor begunstigde",
      "Jeton d’activation du bénéficiaire",
      "Token aktywacyjny beneficjenta",
      "Token di attivazione del beneficiario",
    ],
    "Share this token securely with the beneficiary. It expires in 24 hours.": [
      "Teilen Sie dieses Token sicher mit dem Begünstigten. Es läuft nach 24 Stunden ab.",
      "Deel deze token veilig met de begunstigde. Deze verloopt na 24 uur.",
      "Partagez ce jeton en toute sécurité avec le bénéficiaire. Il expire dans 24 heures.",
      "Udostępnij ten token bezpiecznie beneficjentowi. Wygaśnie po 24 godzinach.",
      "Condividi questo token in modo sicuro con il beneficiario. Scade dopo 24 ore.",
    ],
    "Copy Token": [
      "Token kopieren",
      "Token kopiëren",
      "Copier le jeton",
      "Kopiuj token",
      "Copia token",
    ],
    Email: ["E-Mail", "E-mail", "E-mail", "E-mail", "Email"],
    "Activate Account | LEGACY": [
      "Konto aktivieren | LEGACY",
      "Account activeren | LEGACY",
      "Activer le compte | LEGACY",
      "Aktywuj konto | LEGACY",
      "Attiva account | LEGACY",
    ],
    "SECURE INVITATION": [
      "SICHERE EINLADUNG",
      "VEILIGE UITNODIGING",
      "INVITATION SÉCURISÉE",
      "BEZPIECZNE ZAPROSZENIE",
      "INVITO SICURO",
    ],
    "Activate your account": [
      "Aktivieren Sie Ihr Konto",
      "Activeer uw account",
      "Activez votre compte",
      "Aktywuj swoje konto",
      "Attiva il tuo account",
    ],
    "Enter the invitation token shared with you and choose a password.": [
      "Geben Sie das mit Ihnen geteilte Einladungstoken ein und wählen Sie ein Passwort.",
      "Voer de uitnodigingstoken in die met u is gedeeld en kies een wachtwoord.",
      "Saisissez le jeton d’invitation qui vous a été communiqué et choisissez un mot de passe.",
      "Wpisz otrzymany token zaproszenia i wybierz hasło.",
      "Inserisci il token di invito che hai ricevuto e scegli una password.",
    ],
    "LEGACY. Protect what matters. Plan what comes next.": [
      "LEGACY. Schützen Sie, was wichtig ist. Planen Sie, was kommt.",
      "LEGACY. Bescherm wat belangrijk is. Plan wat hierna komt.",
      "LEGACY. Protégez ce qui compte. Préparez la suite.",
      "LEGACY. Chroń to, co ważne. Planuj przyszłość.",
      "LEGACY. Proteggi ciò che conta. Pianifica ciò che verrà.",
    ],
    "Audit Log | LEGACY": [
      "Prüfprotokoll | LEGACY",
      "Auditlogboek | LEGACY",
      "Journal d’audit | LEGACY",
      "Dziennik audytu | LEGACY",
      "Registro di controllo | LEGACY",
    ],
    "LEGACY WORKSPACE": [
      "LEGACY-ARBEITSBEREICH",
      "LEGACY-WERKRUIMTE",
      "ESPACE LEGACY",
      "OBSZAR LEGACY",
      "AREA LEGACY",
    ],
    "A chronological record of actions performed in your LEGACY workspace.": [
      "Eine chronologische Aufzeichnung der Aktionen in Ihrem LEGACY-Arbeitsbereich.",
      "Een chronologisch overzicht van acties in uw LEGACY-werkruimte.",
      "Un historique chronologique des actions effectuées dans votre espace LEGACY.",
      "Chronologiczny zapis działań wykonanych w Twoim obszarze LEGACY.",
      "Un registro cronologico delle azioni svolte nel tuo spazio LEGACY.",
    ],
    "No activity has been recorded yet.": [
      "Es wurden noch keine Aktivitäten aufgezeichnet.",
      "Er zijn nog geen activiteiten vastgelegd.",
      "Aucune activité n’a encore été enregistrée.",
      "Nie zarejestrowano jeszcze żadnej aktywności.",
      "Non è stata ancora registrata alcuna attività.",
    ],
    "System Audit Log | LEGACY": [
      "Systemprüfprotokoll | LEGACY",
      "Systeemauditlogboek | LEGACY",
      "Journal d’audit système | LEGACY",
      "Dziennik audytu systemu | LEGACY",
      "Registro di controllo del sistema | LEGACY",
    ],
    "A chronological record of actions across the entire LEGACY platform.": [
      "Eine chronologische Aufzeichnung der Aktionen auf der gesamten LEGACY-Plattform.",
      "Een chronologisch overzicht van acties op het hele LEGACY-platform.",
      "Un historique chronologique des actions sur toute la plateforme LEGACY.",
      "Chronologiczny zapis działań na całej platformie LEGACY.",
      "Un registro cronologico delle azioni sull’intera piattaforma LEGACY.",
    ],
    "Administrator | LEGACY": [
      "Administrator | LEGACY",
      "Beheerder | LEGACY",
      "Administrateur | LEGACY",
      "Administrator | LEGACY",
      "Amministratore | LEGACY",
    ],
    "SYSTEM CONTROL · ADMINISTRATOR": [
      "SYSTEMSTEUERUNG · ADMINISTRATOR",
      "SYSTEEMBEHEER · BEHEERDER",
      "CONTRÔLE DU SYSTÈME · ADMINISTRATEUR",
      "KONTROLA SYSTEMU · ADMINISTRATOR",
      "CONTROLLO SISTEMA · AMMINISTRATORE",
    ],
    "A separate system-control workspace. You do not act as an owner, beneficiary, or lawyer.":
      [
        "Ein separater Arbeitsbereich zur Systemverwaltung. Sie handeln nicht als Eigentümer, Begünstigter oder Anwalt.",
        "Een aparte werkruimte voor systeembeheer. U handelt niet als eigenaar, begunstigde of advocaat.",
        "Un espace distinct de contrôle du système. Vous n’agissez pas en tant que propriétaire, bénéficiaire ou avocat.",
        "Oddzielny obszar kontroli systemu. Nie działasz jako właściciel, beneficjent ani prawnik.",
        "Uno spazio separato per il controllo del sistema. Non agisci come proprietario, beneficiario o avvocato.",
      ],
    "Loading system data...": [
      "Systemdaten werden geladen...",
      "Systeemgegevens laden...",
      "Chargement des données système...",
      "Ładowanie danych systemu...",
      "Caricamento dei dati di sistema...",
    ],
    Lawyers: ["Anwälte", "Advocaten", "Avocats", "Prawnicy", "Avvocati"],
    "Registered assets": [
      "Registrierte Vermögenswerte",
      "Geregistreerde bezittingen",
      "Actifs enregistrés",
      "Zarejestrowane aktywa",
      "Beni registrati",
    ],
    "Latest 100 accounts": [
      "Letzte 100 Konten",
      "Laatste 100 accounts",
      "100 derniers comptes",
      "Ostatnie 100 kont",
      "Ultimi 100 account",
    ],
    ID: ["ID", "ID", "ID", "ID", "ID"],
    Name: ["Name", "Naam", "Nom", "Imię i nazwisko", "Nome"],
    Role: ["Rolle", "Rol", "Rôle", "Rola", "Ruolo"],
    Created: ["Erstellt", "Aangemaakt", "Créé", "Utworzono", "Creato"],
    "Read-only system view": [
      "Schreibgeschützte Systemansicht",
      "Systeemweergave alleen-lezen",
      "Vue système en lecture seule",
      "Widok systemu tylko do odczytu",
      "Vista di sistema in sola lettura",
    ],
    Type: ["Typ", "Type", "Type", "Typ", "Tipo"],
    Owner: [
      "Eigentümer",
      "Eigenaar",
      "Propriétaire",
      "Właściciel",
      "Proprietario",
    ],
    "Recent requests": [
      "Letzte Anfragen",
      "Recente verzoeken",
      "Demandes récentes",
      "Ostatnie wnioski",
      "Richieste recenti",
    ],
    "Latest 100 requests": [
      "Letzte 100 Anfragen",
      "Laatste 100 verzoeken",
      "100 dernières demandes",
      "Ostatnie 100 wniosków",
      "Ultime 100 richieste",
    ],
    "Lawyer verification": [
      "Anwaltliche Prüfung",
      "Verificatie door advocaat",
      "Vérification par un avocat",
      "Weryfikacja prawnika",
      "Verifica dell’avvocato",
    ],
    "Recent audit activity": [
      "Letzte Prüfaktivitäten",
      "Recente auditactiviteit",
      "Activité récente du journal",
      "Ostatnia aktywność audytu",
      "Attività recente del registro",
    ],
    "Open full audit log": [
      "Vollständiges Prüfprotokoll öffnen",
      "Volledig auditlogboek openen",
      "Ouvrir le journal d’audit complet",
      "Otwórz pełny dziennik audytu",
      "Apri registro di controllo completo",
    ],
    When: ["Zeitpunkt", "Wanneer", "Quand", "Kiedy", "Quando"],
    "Dashboard | LEGACY": [
      "Übersicht | LEGACY",
      "Dashboard | LEGACY",
      "Tableau de bord | LEGACY",
      "Pulpit | LEGACY",
      "Dashboard | LEGACY",
    ],
    "My profile": [
      "Mein Profil",
      "Mijn profiel",
      "Mon profil",
      "Mój profil",
      "Il mio profilo",
    ],
    "Loading…": [
      "Wird geladen…",
      "Laden…",
      "Chargement…",
      "Ładowanie…",
      "Caricamento…",
    ],
    "Loading your account information…": [
      "Ihre Kontoinformationen werden geladen…",
      "Uw accountgegevens worden geladen…",
      "Chargement des informations de votre compte…",
      "Ładowanie informacji o koncie…",
      "Caricamento delle informazioni dell’account…",
    ],
    "People assigned to your assets": [
      "Personen, die Ihren Vermögenswerten zugewiesen sind",
      "Personen toegewezen aan uw bezittingen",
      "Personnes attribuées à vos actifs",
      "Osoby przypisane do Twoich aktywów",
      "Persone assegnate ai tuoi beni",
    ],
    "Transfer requests in your workspace": [
      "Übertragungsanfragen in Ihrem Arbeitsbereich",
      "Overdrachtsverzoeken in uw werkruimte",
      "Demandes de transfert dans votre espace",
      "Wnioski o przekazanie w Twoim obszarze",
      "Richieste di trasferimento nel tuo spazio",
    ],
    "Based only on assets you can access": [
      "Nur basierend auf Vermögenswerten, auf die Sie zugreifen können",
      "Alleen gebaseerd op bezittingen waartoe u toegang heeft",
      "Basé uniquement sur les actifs auxquels vous avez accès",
      "Na podstawie aktywów, do których masz dostęp",
      "Basato solo sui beni a cui puoi accedere",
    ],
    "Use the navigation to access the assets, requests, documents, and transfer conditions available to your role.":
      [
        "Verwenden Sie die Navigation, um auf die für Ihre Rolle verfügbaren Vermögenswerte, Anfragen, Dokumente und Übertragungsbedingungen zuzugreifen.",
        "Gebruik de navigatie om toegang te krijgen tot de bezittingen, verzoeken, documenten en overdrachtsvoorwaarden die voor uw rol beschikbaar zijn.",
        "Utilisez la navigation pour accéder aux actifs, demandes, documents et conditions de transfert disponibles selon votre rôle.",
        "Użyj nawigacji, aby uzyskać dostęp do aktywów, wniosków, dokumentów i warunków przekazania dostępnych dla Twojej roli.",
        "Usa la navigazione per accedere ai beni, alle richieste, ai documenti e alle condizioni di trasferimento disponibili per il tuo ruolo.",
      ],
    "This page is connected to your authenticated LEGACY account. The information shown is loaded from your account session and permitted records.":
      [
        "Diese Seite ist mit Ihrem authentifizierten LEGACY-Konto verbunden. Die angezeigten Informationen stammen aus Ihrer Kontositzung und den freigegebenen Datensätzen.",
        "Deze pagina is gekoppeld aan uw geverifieerde LEGACY-account. De getoonde informatie wordt geladen uit uw accountsessie en toegestane gegevens.",
        "Cette page est liée à votre compte LEGACY authentifié. Les informations affichées proviennent de votre session et des données autorisées.",
        "Ta strona jest połączona z uwierzytelnionym kontem LEGACY. Wyświetlane informacje pochodzą z sesji konta i dozwolonych danych.",
        "Questa pagina è collegata al tuo account LEGACY autenticato. Le informazioni visualizzate provengono dalla sessione dell’account e dai dati consentiti.",
      ],
    "Assets | LEGACY": [
      "Vermögenswerte | LEGACY",
      "Bezittingen | LEGACY",
      "Biens | LEGACY",
      "Aktywa | LEGACY",
      "Beni | LEGACY",
    ],
    "Secure Workspace": [
      "Sicherer Arbeitsbereich",
      "Beveiligde werkruimte",
      "Espace sécurisé",
      "Bezpieczny obszar roboczy",
      "Spazio di lavoro sicuro",
    ],
    "Register assets, monitor their estimated value, and organize their inheritance distribution.":
      [
        "Registrieren Sie Vermögenswerte, überwachen Sie ihren geschätzten Wert und organisieren Sie die Erbverteilung.",
        "Registreer bezittingen, houd hun geschatte waarde bij en organiseer de verdeling van de erfenis.",
        "Enregistrez les actifs, suivez leur valeur estimée et organisez leur répartition successorale.",
        "Rejestruj aktywa, monitoruj ich szacowaną wartość i organizuj podział spadku.",
        "Registra i beni, monitora il loro valore stimato e organizza la distribuzione ereditaria.",
      ],
    "Select an asset and decide how its shares are distributed among your beneficiaries.":
      [
        "Wählen Sie einen Vermögenswert aus und legen Sie fest, wie seine Anteile unter den Begünstigten verteilt werden.",
        "Selecteer een bezit en bepaal hoe de aandelen onder uw begunstigden worden verdeeld.",
        "Sélectionnez un actif et décidez de la répartition de ses parts entre vos bénéficiaires.",
        "Wybierz aktywo i zdecyduj, jak rozdzielić jego udziały między beneficjentów.",
        "Seleziona un bene e decidi come distribuire le quote tra i beneficiari.",
      ],
    "Estimated Value": [
      "Geschätzter Wert",
      "Geschatte waarde",
      "Valeur estimée",
      "Szacowana wartość",
      "Valore stimato",
    ],
    "My Profile | LEGACY": [
      "Mein Profil | LEGACY",
      "Mijn profiel | LEGACY",
      "Mon profil | LEGACY",
      "Mój profil | LEGACY",
      "Il mio profilo | LEGACY",
    ],
    "ACCOUNT SETTINGS": [
      "KONTOEINSTELLUNGEN",
      "ACCOUNTINSTELLINGEN",
      "PARAMÈTRES DU COMPTE",
      "USTAWIENIA KONTA",
      "IMPOSTAZIONI ACCOUNT",
    ],
    "Requests | LEGACY": [
      "Anfragen | LEGACY",
      "Verzoeken | LEGACY",
      "Demandes | LEGACY",
      "Wnioski | LEGACY",
      "Richieste | LEGACY",
    ],
    ACCOUNT: ["KONTO", "ACCOUNT", "COMPTE", "KONTO", "ACCOUNT"],
    "Total Requests": [
      "Anfragen insgesamt",
      "Totaal aantal verzoeken",
      "Nombre total de demandes",
      "Łączna liczba wniosków",
      "Richieste totali",
    ],
    "All submitted requests": [
      "Alle eingereichten Anfragen",
      "Alle ingediende verzoeken",
      "Toutes les demandes soumises",
      "Wszystkie złożone wnioski",
      "Tutte le richieste inviate",
    ],
    "Awaiting review": [
      "Warten auf Prüfung",
      "Wacht op beoordeling",
      "En attente d’examen",
      "Oczekuje na weryfikację",
      "In attesa di revisione",
    ],
    "Approved requests": [
      "Genehmigte Anfragen",
      "Goedgekeurde verzoeken",
      "Demandes approuvées",
      "Zatwierdzone wnioski",
      "Richieste approvate",
    ],
    "Rejected requests": [
      "Abgelehnte Anfragen",
      "Afgewezen verzoeken",
      "Demandes rejetées",
      "Odrzucone wnioski",
      "Richieste rifiutate",
    ],
    Request: ["Anfrage", "Verzoek", "Demande", "Wniosek", "Richiesta"],
    "Loading requests...": [
      "Anfragen werden geladen...",
      "Verzoeken laden...",
      "Chargement des demandes...",
      "Ładowanie wniosków...",
      "Caricamento delle richieste...",
    ],
    "Login | LEGACY": [
      "Anmeldung | LEGACY",
      "Inloggen | LEGACY",
      "Connexion | LEGACY",
      "Logowanie | LEGACY",
      "Accesso | LEGACY",
    ],
    "Documents | LEGACY": [
      "Dokumente | LEGACY",
      "Documenten | LEGACY",
      "Documents | LEGACY",
      "Dokumenty | LEGACY",
      "Documenti | LEGACY",
    ],
    "Keep a structured record of documents connected to your digital and physical assets.":
      [
        "Führen Sie strukturierte Aufzeichnungen zu Dokumenten, die mit Ihren digitalen und physischen Vermögenswerten verbunden sind.",
        "Houd een gestructureerd overzicht bij van documenten die verband houden met uw digitale en fysieke bezittingen.",
        "Conservez un registre structuré des documents liés à vos actifs numériques et physiques.",
        "Prowadź uporządkowany rejestr dokumentów powiązanych z aktywami cyfrowymi i fizycznymi.",
        "Conserva un registro strutturato dei documenti collegati ai tuoi beni digitali e fisici.",
      ],
    "Save its details and, if available, a secure reference link.": [
      "Speichern Sie die Angaben und, falls vorhanden, einen sicheren Referenzlink.",
      "Sla de gegevens op en, indien beschikbaar, een beveiligde referentielink.",
      "Enregistrez ses informations et, si disponible, un lien de référence sécurisé.",
      "Zapisz szczegóły i, jeśli jest dostępny, bezpieczny odnośnik.",
      "Salva i dettagli e, se disponibile, un collegamento di riferimento sicuro.",
    ],
    Supporting: [
      "Nachweise",
      "Ondersteunend",
      "Justificatifs",
      "Dokumenty potwierdzające",
      "Documenti di supporto",
    ],
    "Death Certificate": [
      "Sterbeurkunde",
      "Overlijdensakte",
      "Acte de décès",
      "Akt zgonu",
      "Certificato di morte",
    ],
    "Related request ID (for beneficiary supporting documents)": [
      "Zugehörige Anfragen-ID (für Nachweise des Begünstigten)",
      "Bijbehorende verzoek-ID (voor ondersteunende documenten van begunstigden)",
      "ID de la demande associée (pour les justificatifs du bénéficiaire)",
      "ID powiązanego wniosku (dla dokumentów beneficjenta)",
      "ID della richiesta correlata (per i documenti del beneficiario)",
    ],
    "Upload file (PDF, JPG or PNG; maximum 5 MB)": [
      "Datei hochladen (PDF, JPG oder PNG; maximal 5 MB)",
      "Bestand uploaden (PDF, JPG of PNG; maximaal 5 MB)",
      "Téléverser un fichier (PDF, JPG ou PNG ; 5 Mo maximum)",
      "Prześlij plik (PDF, JPG lub PNG; maksymalnie 5 MB)",
      "Carica file (PDF, JPG o PNG; massimo 5 MB)",
    ],
    "External document link (optional, metadata records only)": [
      "Externer Dokumentlink (optional, nur Metadateneintrag)",
      "Externe documentlink (optioneel, alleen metadatagegevens)",
      "Lien externe vers le document (facultatif, métadonnées uniquement)",
      "Zewnętrzny link do dokumentu (opcjonalnie, tylko metadane)",
      "Link esterno al documento (facoltativo, solo metadati)",
    ],
    "Save / Upload Document": [
      "Dokument speichern / hochladen",
      "Document opslaan / uploaden",
      "Enregistrer / téléverser le document",
      "Zapisz / prześlij dokument",
      "Salva / carica documento",
    ],
    "No document records yet. Add your first record.": [
      "Es sind noch keine Dokumente vorhanden. Fügen Sie Ihren ersten Eintrag hinzu.",
      "Er zijn nog geen documentgegevens. Voeg uw eerste document toe.",
      "Aucun document n’est encore enregistré. Ajoutez votre premier document.",
      "Nie ma jeszcze dokumentów. Dodaj pierwszy wpis.",
      "Non ci sono ancora documenti registrati. Aggiungi il primo.",
    ],
    "Additional safeguard": [
      "Zusätzliche Schutzmaßnahme",
      "Extra beveiliging",
      "Mesure de protection supplémentaire",
      "Dodatkowe zabezpieczenie",
      "Misura di sicurezza aggiuntiva",
    ],
    "What this means": [
      "Was das bedeutet",
      "Wat dit betekent",
      "Ce que cela signifie",
      "Co to oznacza",
      "Cosa significa",
    ],
    Light: ["Hell", "Licht", "Clair", "Jasny", "Chiaro"],
    Dark: ["Dunkel", "Donker", "Sombre", "Ciemny", "Scuro"],
  });

  // برچسب‌ها و توضیحات ثابت باقی‌مانده صفحه‌ها را هم اینجا پوشش می‌دهیم.
  // Adds more phrases to legacyThreePhrases (fa, ar, es).
  Object.assign(legacyThreePhrases, {
    "LEGACY | Digital Inheritance": [
      "LEGACY | میراث دیجیتال",
      "LEGACY | الميراث الرقمي",
      "LEGACY | Herencia digital",
    ],
    "Additional safeguard": [
      "تمهید حفاظتی تکمیلی",
      "إجراء حماية إضافي",
      "Protección adicional",
    ],
    "What this means": [
      "معنای این موارد",
      "ماذا يعني ذلك",
      "Qué significa esto",
    ],
    Profile: ["پروفایل", "الملف الشخصي", "Perfil"],
  });

  // Adds more phrases to localizedPhrases (de, nl, fr, pl, it).
  Object.assign(localizedPhrases, {
    "Create Transfer Rule | LEGACY": [
      "Übertragungsregel erstellen | LEGACY",
      "Overdrachtsregel aanmaken | LEGACY",
      "Créer une règle de transfert | LEGACY",
      "Utwórz zasadę przekazania | LEGACY",
      "Crea regola di trasferimento | LEGACY",
    ],
    WORKSPACE: [
      "ARBEITSBEREICH",
      "WERKRUIMTE",
      "ESPACE DE TRAVAIL",
      "OBSZAR ROBOCZY",
      "AREA DI LAVORO",
    ],
    "INHERITANCE MANAGEMENT": [
      "ERBSCHAFTSVERWALTUNG",
      "NALATENSCHAPSBEHEER",
      "GESTION DE SUCCESSION",
      "ZARZĄDZANIE SPADKIEM",
      "GESTIONE DELL’EREDITÀ",
    ],
    "Create Transfer Rule": [
      "Übertragungsregel erstellen",
      "Overdrachtsregel aanmaken",
      "Créer une règle de transfert",
      "Utwórz zasadę przekazania",
      "Crea regola di trasferimento",
    ],
    "NEW TRANSFER RULE": [
      "NEUE ÜBERTRAGUNGSREGEL",
      "NIEUWE OVERDRACHTSREGEL",
      "NOUVELLE RÈGLE DE TRANSFERT",
      "NOWA ZASADA PRZEKAZANIA",
      "NUOVA REGOLA DI TRASFERIMENTO",
    ],
    Asset: ["Vermögenswert", "Bezit", "Actif", "Aktywo", "Bene"],
    "House, apartment or property": [
      "Haus, Wohnung oder Immobilie",
      "Huis, appartement of onroerend goed",
      "Maison, appartement ou propriété",
      "Dom, mieszkanie lub nieruchomość",
      "Casa, appartamento o proprietà",
    ],
    "Car or other vehicles": [
      "Auto oder andere Fahrzeuge",
      "Auto of andere voertuigen",
      "Voiture ou autres véhicules",
      "Samochód lub inne pojazdy",
      "Auto o altri veicoli",
    ],
    "Financial Assets": [
      "Finanzielle Vermögenswerte",
      "Financiële bezittingen",
      "Actifs financiers",
      "Aktywa finansowe",
      "Attività finanziarie",
    ],
    "Bank accounts and investments": [
      "Bankkonten und Anlagen",
      "Bankrekeningen en beleggingen",
      "Comptes bancaires et placements",
      "Konta bankowe i inwestycje",
      "Conti bancari e investimenti",
    ],
    "← Back": ["← Zurück", "← Terug", "← Retour", "← Wstecz", "← Indietro"],
    "LEGACY ©️ 2026 — Digital Inheritance Management": [
      "LEGACY ©️ 2026 — Verwaltung digitaler Erbschaften",
      "LEGACY ©️ 2026 — Beheer van digitale nalatenschappen",
      "LEGACY ©️ 2026 — Gestion de l’héritage numérique",
      "LEGACY ©️ 2026 — Zarządzanie dziedzictwem cyfrowym",
      "LEGACY ©️ 2026 — Gestione dell’eredità digitale",
    ],
    "SYSTEM CONTROL": [
      "SYSTEMSTEUERUNG",
      "SYSTEEMBEHEER",
      "CONTRÔLE DU SYSTÈME",
      "KONTROLA SYSTEMU",
      "CONTROLLO DEL SISTEMA",
    ],
    "ADMINISTRATOR SETTINGS": [
      "ADMINISTRATOREINSTELLUNGEN",
      "BEHEERDERSINSTELLINGEN",
      "PARAMÈTRES ADMINISTRATEUR",
      "USTAWIENIA ADMINISTRATORA",
      "IMPOSTAZIONI AMMINISTRATORE",
    ],
    "Manage your administrator identity and account security.": [
      "Verwalten Sie Ihre Administratoridentität und Kontosicherheit.",
      "Beheer uw beheerdersidentiteit en accountbeveiliging.",
      "Gérez votre identité d’administrateur et la sécurité de votre compte.",
      "Zarządzaj tożsamością administratora i bezpieczeństwem konta.",
      "Gestisci la tua identità di amministratore e la sicurezza dell’account.",
    ],
    "Your personal account information.": [
      "Ihre persönlichen Kontoinformationen.",
      "Uw persoonlijke accountgegevens.",
      "Les informations personnelles de votre compte.",
      "Twoje osobiste informacje o koncie.",
      "Le informazioni personali del tuo account.",
    ],
    "Update the name associated with your account.": [
      "Aktualisieren Sie den mit Ihrem Konto verknüpften Namen.",
      "Werk de naam bij die aan uw account is gekoppeld.",
      "Mettez à jour le nom associé à votre compte.",
      "Zaktualizuj nazwę powiązaną z kontem.",
      "Aggiorna il nome associato al tuo account.",
    ],
    "Keep your account protected with a strong password.": [
      "Schützen Sie Ihr Konto mit einem sicheren Passwort.",
      "Bescherm uw account met een sterk wachtwoord.",
      "Protégez votre compte avec un mot de passe robuste.",
      "Chroń konto silnym hasłem.",
      "Proteggi il tuo account con una password sicura.",
    ],
    "Sign out of your LEGACY account on this device.": [
      "Melden Sie sich auf diesem Gerät von Ihrem LEGACY-Konto ab.",
      "Meld u op dit apparaat af bij uw LEGACY-account.",
      "Déconnectez-vous de votre compte LEGACY sur cet appareil.",
      "Wyloguj się z konta LEGACY na tym urządzeniu.",
      "Esci dal tuo account LEGACY su questo dispositivo.",
    ],
    "Organize the people associated with your registered assets.": [
      "Organisieren Sie die Personen, die Ihren registrierten Vermögenswerten zugeordnet sind.",
      "Organiseer de personen die aan uw geregistreerde bezittingen zijn gekoppeld.",
      "Organisez les personnes associées à vos actifs enregistrés.",
      "Uporządkuj osoby powiązane z zarejestrowanymi aktywami.",
      "Organizza le persone associate ai beni registrati.",
    ],
    "NEW BENEFICIARY": [
      "NEUER BEGÜNSTIGTER",
      "NIEUWE BEGUNSTIGDE",
      "NOUVEAU BÉNÉFICIAIRE",
      "NOWY BENEFICJENT",
      "NUOVO BENEFICIARIO",
    ],
    "YOUR NETWORK": [
      "IHR NETZWERK",
      "UW NETWERK",
      "VOTRE RÉSEAU",
      "TWOJA SIEĆ",
      "LA TUA RETE",
    ],
    "Add a beneficiary to start building your inheritance network.": [
      "Fügen Sie einen Begünstigten hinzu, um Ihr Erbschaftsnetzwerk aufzubauen.",
      "Voeg een begunstigde toe om uw nalatenschapsnetwerk op te bouwen.",
      "Ajoutez un bénéficiaire pour commencer à créer votre réseau de succession.",
      "Dodaj beneficjenta, aby rozpocząć tworzenie sieci dziedziczenia.",
      "Aggiungi un beneficiario per iniziare a creare la tua rete ereditaria.",
    ],
    ACCOUNTABILITY: [
      "RECHENSCHAFT",
      "VERANTWOORDING",
      "RESPONSABILITÉ",
      "ROZLICZALNOŚĆ",
      "RESPONSABILITÀ",
    ],
    "Loading activity...": [
      "Aktivität wird geladen...",
      "Activiteit laden...",
      "Chargement de l’activité...",
      "Ładowanie aktywności...",
      "Caricamento attività...",
    ],
    "No platform activity has been recorded yet.": [
      "Auf der Plattform wurden noch keine Aktivitäten aufgezeichnet.",
      "Er is nog geen platformactiviteit vastgelegd.",
      "Aucune activité n’a encore été enregistrée sur la plateforme.",
      "Nie zarejestrowano jeszcze żadnej aktywności na platformie.",
      "Non è stata ancora registrata alcuna attività sulla piattaforma.",
    ],
    "LEGACY | Digital Inheritance": [
      "LEGACY | Digitales Erbe",
      "LEGACY | Digitale nalatenschap",
      "LEGACY | Héritage numérique",
      "LEGACY | Dziedzictwo cyfrowe",
      "LEGACY | Eredità digitale",
    ],
    "DIGITAL INHERITANCE MANAGEMENT": [
      "VERWALTUNG DIGITALER ERBSCHAFTEN",
      "BEHEER VAN DIGITALE NALATENSCHAPPEN",
      "GESTION DE L’HÉRITAGE NUMÉRIQUE",
      "ZARZĄDZANIE DZIEDZICTWEM CYFROWYM",
      "GESTIONE DELL’EREDITÀ DIGITALE",
    ],
    "Your Legacy.": [
      "Ihr Vermächtnis.",
      "Uw nalatenschap.",
      "Votre héritage.",
      "Twoje dziedzictwo.",
      "La tua eredità.",
    ],
    "Protected Beyond Life.": [
      "Über das Leben hinaus geschützt.",
      "Beschermd, ook na het leven.",
      "Protégé au-delà de la vie.",
      "Chronione także po życiu.",
      "Protetto oltre la vita.",
    ],
    "A secure digital platform for managing assets, inheritance, and the future of your loved ones.":
      [
        "Eine sichere digitale Plattform zur Verwaltung von Vermögenswerten, Erbschaften und der Zukunft Ihrer Angehörigen.",
        "Een veilig digitaal platform voor het beheren van bezittingen, nalatenschap en de toekomst van uw dierbaren.",
        "Une plateforme numérique sécurisée pour gérer les actifs, la succession et l’avenir de vos proches.",
        "Bezpieczna platforma cyfrowa do zarządzania aktywami, spadkiem i przyszłością bliskich.",
        "Una piattaforma digitale sicura per gestire beni, eredità e futuro dei tuoi cari.",
      ],
    "Activate your invitation": [
      "Aktivieren Sie Ihre Einladung",
      "Activeer uw uitnodiging",
      "Activez votre invitation",
      "Aktywuj zaproszenie",
      "Attiva il tuo invito",
    ],
    "More Than Just Assets": [
      "Mehr als nur Vermögenswerte",
      "Meer dan alleen bezittingen",
      "Bien plus que des actifs",
      "Więcej niż aktywa",
      "Molto più dei beni",
    ],
    "LEGACY helps individuals organize their digital inheritance, assign beneficiaries, and define exactly how their assets should be transferred.":
      [
        "LEGACY hilft Menschen, ihr digitales Erbe zu organisieren, Begünstigte zuzuweisen und genau festzulegen, wie ihre Vermögenswerte übertragen werden sollen.",
        "LEGACY helpt mensen hun digitale nalatenschap te organiseren, begunstigden toe te wijzen en precies vast te leggen hoe hun bezittingen moeten worden overgedragen.",
        "LEGACY aide chacun à organiser son héritage numérique, à désigner des bénéficiaires et à définir précisément comment ses actifs doivent être transférés.",
        "LEGACY pomaga organizować cyfrowy spadek, przypisywać beneficjentów i określać sposób przekazania aktywów.",
        "LEGACY aiuta a organizzare l’eredità digitale, assegnare beneficiari e definire esattamente come trasferire i beni.",
      ],
    "Register and organize your properties, valuables, and important documents.":
      [
        "Registrieren und organisieren Sie Immobilien, Wertgegenstände und wichtige Dokumente.",
        "Registreer en orden uw eigendommen, waardevolle bezittingen en belangrijke documenten.",
        "Enregistrez et organisez vos biens immobiliers, objets de valeur et documents importants.",
        "Rejestruj i porządkuj nieruchomości, kosztowności i ważne dokumenty.",
        "Registra e organizza proprietà, oggetti di valore e documenti importanti.",
      ],
    "Assign beneficiaries and define their respective inheritance shares.": [
      "Weisen Sie Begünstigte zu und legen Sie ihre jeweiligen Erbanteile fest.",
      "Wijs begunstigden toe en bepaal hun erfdeel.",
      "Désignez des bénéficiaires et définissez leurs parts d’héritage respectives.",
      "Przypisz beneficjentów i określ ich udziały spadkowe.",
      "Assegna i beneficiari e definisci le rispettive quote ereditarie.",
    ],
    "Submit, review, and manage inheritance requests through a defined workflow.":
      [
        "Reichen Sie Erbschaftsanträge über einen festgelegten Ablauf ein, prüfen und verwalten Sie sie.",
        "Dien verzoeken over nalatenschap in en beheer en beoordeel ze via een vast proces.",
        "Soumettez, examinez et gérez les demandes de succession selon un processus défini.",
        "Składaj, rozpatruj i zarządzaj wnioskami spadkowymi według określonego procesu.",
        "Invia, esamina e gestisci le richieste di successione tramite un flusso definito.",
      ],
    "Controlled Access": [
      "Kontrollierter Zugriff",
      "Gecontroleerde toegang",
      "Accès contrôlé",
      "Kontrolowany dostęp",
      "Accesso controllato",
    ],
    "Define permissions and transfer conditions for every registered asset.": [
      "Legen Sie Berechtigungen und Übertragungsbedingungen für jeden registrierten Vermögenswert fest.",
      "Stel machtigingen en overdrachtsvoorwaarden in voor elke geregistreerde bezitting.",
      "Définissez les autorisations et les conditions de transfert pour chaque actif enregistré.",
      "Określ uprawnienia i warunki przekazania dla każdego zarejestrowanego aktywa.",
      "Definisci autorizzazioni e condizioni di trasferimento per ogni bene registrato.",
    ],
    "© 2026 LEGACY. All Rights Reserved.": [
      "© 2026 LEGACY. Alle Rechte vorbehalten.",
      "© 2026 LEGACY. Alle rechten voorbehouden.",
      "© 2026 LEGACY. Tous droits réservés.",
      "© 2026 LEGACY. Wszelkie prawa zastrzeżone.",
      "© 2026 LEGACY. Tutti i diritti riservati.",
    ],
    "Transfer Rules | LEGACY": [
      "Übertragungsregeln | LEGACY",
      "Overdrachtsregels | LEGACY",
      "Règles de transfert | LEGACY",
      "Zasady przekazania | LEGACY",
      "Regole di trasferimento | LEGACY",
    ],
    "Estimated Value ($)": [
      "Geschätzter Wert ($)",
      "Geschatte waarde ($)",
      "Valeur estimée ($)",
      "Szacowana wartość ($)",
      "Valore stimato ($)",
    ],
    "INHERITANCE DISTRIBUTION": [
      "ERBVERTEILUNG",
      "VERDELING VAN DE NALATENSCHAP",
      "RÉPARTITION DE LA SUCCESSION",
      "PODZIAŁ SPADKU",
      "DISTRIBUZIONE EREDITARIA",
    ],
    "Select an asset to view its beneficiaries.": [
      "Wählen Sie einen Vermögenswert aus, um die Begünstigten anzuzeigen.",
      "Selecteer een bezit om de begunstigden te bekijken.",
      "Sélectionnez un actif pour afficher ses bénéficiaires.",
      "Wybierz aktywo, aby zobaczyć beneficjentów.",
      "Seleziona un bene per visualizzare i beneficiari.",
    ],
    "ESTATE OVERVIEW": [
      "NACHLASSÜBERSICHT",
      "OVERZICHT VAN DE NALATENSCHAP",
      "APERÇU DU PATRIMOINE",
      "PRZEGLĄD MAJĄTKU",
      "PANORAMICA DEL PATRIMONIO",
    ],
    "Review the assets currently registered in your estate.": [
      "Prüfen Sie die derzeit in Ihrem Nachlass registrierten Vermögenswerte.",
      "Bekijk de bezittingen die momenteel in uw nalatenschap zijn geregistreerd.",
      "Consultez les actifs actuellement enregistrés dans votre patrimoine.",
      "Sprawdź aktywa obecnie zarejestrowane w Twoim majątku.",
      "Esamina i beni attualmente registrati nel tuo patrimonio.",
    ],
    "Your registered assets will appear here.": [
      "Ihre registrierten Vermögenswerte werden hier angezeigt.",
      "Uw geregistreerde bezittingen verschijnen hier.",
      "Vos actifs enregistrés apparaîtront ici.",
      "Tutaj pojawią się zarejestrowane aktywa.",
      "Qui appariranno i beni registrati.",
    ],
    "LEGACY — Digital Inheritance Management": [
      "LEGACY — Verwaltung digitaler Erbschaften",
      "LEGACY — Beheer van digitale nalatenschappen",
      "LEGACY — Gestion de l’héritage numérique",
      "LEGACY — Zarządzanie dziedzictwem cyfrowym",
      "LEGACY — Gestione dell’eredità digitale",
    ],
    "Educational prototype · Not a legal service": [
      "Bildungsprototyp · Keine Rechtsdienstleistung",
      "Educatief prototype · Geen juridische dienst",
      "Prototype éducatif · Pas un service juridique",
      "Prototyp edukacyjny · Nie jest usługą prawną",
      "Prototipo educativo · Non è un servizio legale",
    ],
    "View and update your LEGACY account information.": [
      "Zeigen Sie Ihre LEGACY-Kontoinformationen an und aktualisieren Sie sie.",
      "Bekijk en werk uw LEGACY-accountgegevens bij.",
      "Consultez et mettez à jour les informations de votre compte LEGACY.",
      "Wyświetl i zaktualizuj informacje o koncie LEGACY.",
      "Visualizza e aggiorna le informazioni del tuo account LEGACY.",
    ],
    "Review, verify, and track asset-related inheritance requests.": [
      "Prüfen, verifizieren und verfolgen Sie erbschaftsbezogene Anfragen zu Vermögenswerten.",
      "Beoordeel, verifieer en volg verzoeken over de nalatenschap van bezittingen.",
      "Examinez, vérifiez et suivez les demandes de succession liées aux actifs.",
      "Weryfikuj i śledź wnioski spadkowe dotyczące aktywów.",
      "Esamina, verifica e monitora le richieste ereditarie relative ai beni.",
    ],
    "BENEFICIARY ACTION": [
      "AKTION DES BEGÜNSTIGTEN",
      "ACTIE VAN DE BEGUNSTIGDE",
      "ACTION DU BÉNÉFICIAIRE",
      "DZIAŁANIE BENEFICJENTA",
      "AZIONE DEL BENEFICIARIO",
    ],
    "Submit a request concerning an asset assigned to you.": [
      "Reichen Sie eine Anfrage zu einem Ihnen zugewiesenen Vermögenswert ein.",
      "Dien een verzoek in over een bezit dat aan u is toegewezen.",
      "Soumettez une demande concernant un actif qui vous est attribué.",
      "Złóż wniosek dotyczący aktywa przypisanego do Ciebie.",
      "Invia una richiesta relativa a un bene assegnato a te.",
    ],
    "Asset ID": [
      "Vermögenswert-ID",
      "Bezits-ID",
      "ID de l’actif",
      "ID aktywa",
      "ID del bene",
    ],
    "REQUEST REGISTER": [
      "ANFRAGENREGISTER",
      "VERZOEKENREGISTER",
      "REGISTRE DES DEMANDES",
      "REJESTR WNIOSKÓW",
      "REGISTRO RICHIESTE",
    ],
    "View and manage submitted requests.": [
      "Zeigen und verwalten Sie eingereichte Anfragen.",
      "Bekijk en beheer ingediende verzoeken.",
      "Consultez et gérez les demandes soumises.",
      "Wyświetlaj i zarządzaj złożonymi wnioskami.",
      "Visualizza e gestisci le richieste inviate.",
    ],
    "A private space to organize what matters, define who it is meant for, and make your wishes easier to understand and follow.":
      [
        "Ein privater Bereich, um Wichtiges zu ordnen, Empfänger festzulegen und Ihre Wünsche verständlich und nachvollziehbar zu machen.",
        "Een privéruimte om te ordenen wat belangrijk is, te bepalen voor wie het bedoeld is en uw wensen duidelijk en uitvoerbaar te maken.",
        "Un espace privé pour organiser ce qui compte, définir à qui cela s’adresse et rendre vos souhaits faciles à comprendre et à suivre.",
        "Prywatna przestrzeń do porządkowania ważnych spraw, wskazywania odbiorców i jasnego przedstawiania swoich życzeń.",
        "Uno spazio privato per organizzare ciò che conta, definire a chi è destinato e rendere i tuoi desideri chiari e facili da seguire.",
      ],
    "Traceable activity history": [
      "Nachvollziehbarer Aktivitätsverlauf",
      "Traceerbare activiteitengeschiedenis",
      "Historique des activités traçable",
      "Możliwa do prześledzenia historia działań",
      "Cronologia delle attività tracciabile",
    ],
    "Plan with care. Preserve with clarity.": [
      "Planen Sie sorgfältig. Bewahren Sie Klarheit.",
      "Plan zorgvuldig. Bewaar duidelijkheid.",
      "Planifiez avec soin. Préservez avec clarté.",
      "Planuj z rozwagą. Zachowuj przejrzystość.",
      "Pianifica con cura. Conserva con chiarezza.",
    ],
    "LEGACY ACCESS": [
      "LEGACY-ZUGANG",
      "LEGACY-TOEGANG",
      "ACCÈS LEGACY",
      "DOSTĘP LEGACY",
      "ACCESSO LEGACY",
    ],
    "Secure workspace": [
      "Sicherer Arbeitsbereich",
      "Beveiligde werkruimte",
      "Espace sécurisé",
      "Bezpieczny obszar roboczy",
      "Spazio di lavoro sicuro",
    ],
    "YOUR LEGACY STARTS HERE": [
      "IHR VERMÄCHTNIS BEGINNT HIER",
      "UW NALATENSCHAP BEGINT HIER",
      "VOTRE HÉRITAGE COMMENCE ICI",
      "TWOJE DZIEDZICTWO ZACZYNA SIĘ TUTAJ",
      "LA TUA EREDITÀ INIZIA QUI",
    ],
    "YOUR RECORDS": [
      "IHRE UNTERLAGEN",
      "UW GEGEVENS",
      "VOS DOSSIERS",
      "TWOJE DOKUMENTY",
      "I TUOI DOCUMENTI",
    ],
    "Add a document record": [
      "Dokumenteintrag hinzufügen",
      "Documentregistratie toevoegen",
      "Ajouter un enregistrement de document",
      "Dodaj wpis dokumentu",
      "Aggiungi una registrazione del documento",
    ],
    "Related asset (optional)": [
      "Zugehöriger Vermögenswert (optional)",
      "Gerelateerd bezit (optioneel)",
      "Actif associé (facultatif)",
      "Powiązane aktywo (opcjonalnie)",
      "Bene correlato (facoltativo)",
    ],
    "General document": [
      "Allgemeines Dokument",
      "Algemeen document",
      "Document général",
      "Dokument ogólny",
      "Documento generale",
    ],
    "Document register": [
      "Dokumentenregister",
      "Documentenregister",
      "Registre des documents",
      "Rejestr dokumentów",
      "Registro documenti",
    ],
    "Loading records...": [
      "Einträge werden geladen...",
      "Gegevens laden...",
      "Chargement des dossiers...",
      "Ładowanie rekordów...",
      "Caricamento dei record...",
    ],
    "Additional safeguard": [
      "Zusätzliche Schutzmaßnahme",
      "Extra beveiliging",
      "Mesure de protection supplémentaire",
      "Dodatkowe zabezpieczenie",
      "Misura di sicurezza aggiuntiva",
    ],
    "What this means": [
      "Was das bedeutet",
      "Wat dit betekent",
      "Ce que cela signifie",
      "Co to oznacza",
      "Cosa significa",
    ],
  });

  // Two WeakMaps remember the English text of each node and attribute, so switching language twice does not translate a translation again.
  const textState = new WeakMap();
  const attrState = new WeakMap();
  // Expanded page-copy translations. Keep all five locale columns in this order: de, nl, fr, pl, it.
  // این واژه‌نامه متن‌های صفحه‌ها را ترجمه می‌کند؛ اگر متن تازه‌ای اضافه کردید،
  // برای هر پنج زبان ترجمه‌اش را هم اضافه کنید تا متن انگلیسی به‌عنوان جایگزین باقی نماند.
  // Adds more phrases to localizedPhrases (de, nl, fr, pl, it).
  Object.assign(localizedPhrases, {
    "Your Legacy.": [
      "Ihr Vermächtnis.",
      "Uw nalatenschap.",
      "Votre héritage.",
      "Twoje dziedzictwo.",
      "La tua eredità.",
    ],
    "Protected Beyond Life.": [
      "Über das Leben hinaus geschützt.",
      "Beschermd, ook na het leven.",
      "Protégé au-delà de la vie.",
      "Chronione także po życiu.",
      "Protetta oltre la vita.",
    ],
    "A secure digital platform for managing assets, inheritance, and the future of your loved ones.":
      [
        "Eine sichere digitale Plattform zur Verwaltung von Vermögenswerten, Erbschaften und der Zukunft Ihrer Angehörigen.",
        "Een veilig digitaal platform voor het beheren van bezittingen, erfenissen en de toekomst van uw dierbaren.",
        "Une plateforme numérique sécurisée pour gérer les biens, les successions et l’avenir de vos proches.",
        "Bezpieczna platforma cyfrowa do zarządzania majątkiem, dziedziczeniem i przyszłością bliskich.",
        "Una piattaforma digitale sicura per gestire beni, eredità e futuro dei propri cari.",
      ],
    "A private space to organize what matters, define who it is meant for, and make your wishes easier to understand and follow.":
      [
        "Ein geschützter Bereich, um Wichtiges zu ordnen, Empfänger festzulegen und Ihre Wünsche verständlich und nachvollziehbar zu machen.",
        "Een privéruimte om belangrijke zaken te ordenen, begunstigden aan te wijzen en uw wensen duidelijk en uitvoerbaar vast te leggen.",
        "Un espace privé pour organiser ce qui compte, désigner les bénéficiaires et rendre vos volontés faciles à comprendre et à suivre.",
        "Prywatna przestrzeń do porządkowania ważnych spraw, wskazywania osób uprawnionych i jasnego określania swoich życzeń.",
        "Uno spazio privato per organizzare ciò che conta, indicare i beneficiari e rendere le proprie volontà chiare e facili da seguire.",
      ],
    "Traceable activity history": [
      "Nachvollziehbarer Aktivitätsverlauf",
      "Controleerbare activiteitengeschiedenis",
      "Historique des activités traçable",
      "Możliwa do prześledzenia historia działań",
      "Cronologia delle attività tracciabile",
    ],
    "Your records in one place": [
      "Alle Ihre Unterlagen an einem Ort",
      "Al uw gegevens op één plek",
      "Tous vos dossiers au même endroit",
      "Wszystkie dokumenty w jednym miejscu",
      "Tutti i tuoi documenti in un unico posto",
    ],
    "Plan with care. Preserve with clarity.": [
      "Planen Sie sorgfältig. Bewahren Sie Klarheit.",
      "Plan zorgvuldig. Bewaar alles helder.",
      "Préparez l’avenir avec soin et clarté.",
      "Planuj uważnie. Zachowaj przejrzystość.",
      "Pianifica con cura. Conserva con chiarezza.",
    ],
    "Permissions by role": [
      "Berechtigungen nach Rolle",
      "Machtigingen per rol",
      "Autorisations selon le rôle",
      "Uprawnienia zależne od roli",
      "Autorizzazioni in base al ruolo",
    ],
    "Structured transfer rules": [
      "Strukturierte Übertragungsregeln",
      "Gestructureerde overdrachtsregels",
      "Règles de transfert structurées",
      "Ustrukturyzowane zasady przekazania",
      "Regole di trasferimento strutturate",
    ],
    "Secure workspace": [
      "Sicherer Arbeitsbereich",
      "Beveiligde werkruimte",
      "Espace de travail sécurisé",
      "Bezpieczny obszar roboczy",
      "Area di lavoro sicura",
    ],
    "YOUR LEGACY STARTS HERE": [
      "IHR VERMÄCHTNIS BEGINNT HIER",
      "UW NALATENSCHAP BEGINT HIER",
      "VOTRE HÉRITAGE COMMENCE ICI",
      "TWOJE DZIEDZICTWO ZACZYNA SIĘ TUTAJ",
      "LA TUA EREDITÀ INIZIA QUI",
    ],
    "Manage what matters. Protect what comes next.": [
      "Verwalten Sie, was wichtig ist. Schützen Sie, was kommt.",
      "Beheer wat belangrijk is. Bescherm wat volgt.",
      "Gérez ce qui compte. Protégez ce qui vient.",
      "Zadbaj o to, co ważne. Chroń to, co nadejdzie.",
      "Gestisci ciò che conta. Proteggi ciò che verrà.",
    ],
    "Account access": [
      "Kontozugriff",
      "Accounttoegang",
      "Accès au compte",
      "Dostęp do konta",
      "Accesso all’account",
    ],
    "Login to Your Account": [
      "Bei Ihrem Konto anmelden",
      "Inloggen op uw account",
      "Se connecter à votre compte",
      "Zaloguj się na konto",
      "Accedi al tuo account",
    ],
    "Email Address": [
      "E-Mail-Adresse",
      "E-mailadres",
      "Adresse e-mail",
      "Adres e-mail",
      "Indirizzo e-mail",
    ],
    Password: ["Passwort", "Wachtwoord", "Mot de passe", "Hasło", "Password"],
    "Full Name": [
      "Vollständiger Name",
      "Volledige naam",
      "Nom complet",
      "Imię i nazwisko",
      "Nome completo",
    ],
    "Create Account": [
      "Konto erstellen",
      "Account aanmaken",
      "Créer un compte",
      "Utwórz konto",
      "Crea account",
    ],
    Register: [
      "Registrieren",
      "Registreren",
      "S’inscrire",
      "Zarejestruj się",
      "Registrati",
    ],
    Login: ["Anmelden", "Inloggen", "Se connecter", "Logowanie", "Accedi"],
    "Welcome to LEGACY": [
      "Willkommen bei LEGACY",
      "Welkom bij LEGACY",
      "Bienvenue sur LEGACY",
      "Witamy w LEGACY",
      "Benvenuto in LEGACY",
    ],
    "Manage what matters. Protect what comes next.": [
      "Verwalten Sie, was wichtig ist. Schützen Sie, was kommt.",
      "Beheer wat belangrijk is. Bescherm wat volgt.",
      "Gérez ce qui compte. Protégez ce qui vient.",
      "Zadbaj o to, co ważne. Chroń to, co nadejdzie.",
      "Gestisci ciò che conta. Proteggi ciò che verrà.",
    ],
    Home: ["Startseite", "Home", "Accueil", "Strona główna", "Home"],
    "Already invited?": [
      "Bereits eingeladen?",
      "Al uitgenodigd?",
      "Déjà invité ?",
      "Masz już zaproszenie?",
      "Hai già ricevuto un invito?",
    ],
    "Activate your invitation": [
      "Aktivieren Sie Ihre Einladung",
      "Activeer uw uitnodiging",
      "Activez votre invitation",
      "Aktywuj zaproszenie",
      "Attiva il tuo invito",
    ],
    "More Than Just Assets": [
      "Mehr als nur Vermögenswerte",
      "Meer dan alleen bezittingen",
      "Bien plus que des actifs",
      "Więcej niż tylko majątek",
      "Molto più dei beni",
    ],
    "LEGACY helps individuals organize their digital inheritance, assign beneficiaries, and define exactly how their assets should be transferred.":
      [
        "LEGACY hilft Ihnen, Ihr digitales Erbe zu ordnen, Begünstigte festzulegen und genau zu bestimmen, wie Ihre Vermögenswerte übertragen werden sollen.",
        "LEGACY helpt mensen hun digitale nalatenschap te organiseren, begunstigden aan te wijzen en precies vast te leggen hoe bezittingen moeten worden overgedragen.",
        "LEGACY aide à organiser votre succession numérique, à désigner les bénéficiaires et à définir précisément le transfert de vos biens.",
        "LEGACY pomaga uporządkować cyfrowe dziedzictwo, wskazać beneficjentów i określić sposób przekazania majątku.",
        "LEGACY aiuta a organizzare l’eredità digitale, assegnare i beneficiari e definire con precisione come trasferire i propri beni.",
      ],
    "What We Offer": [
      "Was wir bieten",
      "Wat wij bieden",
      "Ce que nous proposons",
      "Co oferujemy",
      "Cosa offriamo",
    ],
    "Asset Management": [
      "Vermögensverwaltung",
      "Beheer van bezittingen",
      "Gestion des biens",
      "Zarządzanie majątkiem",
      "Gestione dei beni",
    ],
    "Register and organize your properties, valuables, and important documents.":
      [
        "Registrieren und ordnen Sie Immobilien, Wertgegenstände und wichtige Dokumente.",
        "Registreer en orden uw eigendommen, waardevolle bezittingen en belangrijke documenten.",
        "Enregistrez et organisez vos biens, objets de valeur et documents importants.",
        "Rejestruj i porządkuj nieruchomości, kosztowności oraz ważne dokumenty.",
        "Registra e organizza proprietà, oggetti di valore e documenti importanti.",
      ],
    "Beneficiary Management": [
      "Verwaltung der Begünstigten",
      "Beheer van begunstigden",
      "Gestion des bénéficiaires",
      "Zarządzanie beneficjentami",
      "Gestione dei beneficiari",
    ],
    "Assign beneficiaries and define their respective inheritance shares.": [
      "Legen Sie Begünstigte und ihre jeweiligen Erbanteile fest.",
      "Wijs begunstigden aan en bepaal hun erfdeel.",
      "Désignez les bénéficiaires et définissez leurs parts respectives.",
      "Wskaż beneficjentów i określ przypadające im udziały.",
      "Assegna i beneficiari e definisci le rispettive quote ereditarie.",
    ],
    "Secure Requests": [
      "Sichere Anfragen",
      "Veilige verzoeken",
      "Demandes sécurisées",
      "Bezpieczne wnioski",
      "Richieste sicure",
    ],
    "Submit, review, and manage inheritance requests through a defined workflow.":
      [
        "Reichen Sie Erbschaftsanfragen über einen festgelegten Ablauf ein, prüfen und verwalten Sie diese.",
        "Dien verzoeken over de nalatenschap in en beheer en beoordeel ze via een vast proces.",
        "Soumettez, examinez et gérez les demandes de succession selon un processus défini.",
        "Składaj, rozpatruj i zarządzaj wnioskami spadkowymi według określonej procedury.",
        "Invia, esamina e gestisci le richieste di successione tramite una procedura definita.",
      ],
    "Controlled Access": [
      "Kontrollierter Zugriff",
      "Gecontroleerde toegang",
      "Accès contrôlé",
      "Kontrolowany dostęp",
      "Accesso controllato",
    ],
    "Define permissions and transfer conditions for every registered asset.": [
      "Legen Sie Berechtigungen und Übertragungsbedingungen für jeden registrierten Vermögenswert fest.",
      "Bepaal machtigingen en overdrachtsvoorwaarden voor elk geregistreerd bezit.",
      "Définissez les autorisations et les conditions de transfert de chaque bien enregistré.",
      "Określ uprawnienia i warunki przekazania każdego zarejestrowanego składnika majątku.",
      "Definisci autorizzazioni e condizioni di trasferimento per ogni bene registrato.",
    ],
    "Loading your role…": [
      "Ihre Rolle wird geladen …",
      "Uw rol wordt geladen…",
      "Chargement de votre rôle…",
      "Ładowanie Twojej roli…",
      "Caricamento del tuo ruolo…",
    ],
    "Loading activity...": [
      "Aktivitäten werden geladen …",
      "Activiteiten laden…",
      "Chargement des activités…",
      "Ładowanie aktywności…",
      "Caricamento attività…",
    ],
    "Loading requests...": [
      "Anfragen werden geladen …",
      "Verzoeken laden…",
      "Chargement des demandes…",
      "Ładowanie wniosków…",
      "Caricamento richieste…",
    ],
    "Loading assets...": [
      "Vermögenswerte werden geladen …",
      "Bezittingen laden…",
      "Chargement des biens…",
      "Ładowanie majątku…",
      "Caricamento beni…",
    ],
    "No activity has been recorded yet.": [
      "Bisher wurden keine Aktivitäten aufgezeichnet.",
      "Er zijn nog geen activiteiten vastgelegd.",
      "Aucune activité n’a encore été enregistrée.",
      "Nie zarejestrowano jeszcze żadnej aktywności.",
      "Non è stata ancora registrata alcuna attività.",
    ],
    "No Assets Registered": [
      "Keine Vermögenswerte registriert",
      "Geen bezittingen geregistreerd",
      "Aucun bien enregistré",
      "Nie zarejestrowano majątku",
      "Nessun bene registrato",
    ],
    "No Beneficiaries Yet": [
      "Noch keine Begünstigten",
      "Nog geen begunstigden",
      "Aucun bénéficiaire pour le moment",
      "Brak beneficjentów",
      "Nessun beneficiario",
    ],
    "Add a beneficiary to start building your inheritance network.": [
      "Fügen Sie einen Begünstigten hinzu, um Ihr Erbschaftsnetzwerk aufzubauen.",
      "Voeg een begunstigde toe om uw netwerk op te bouwen.",
      "Ajoutez un bénéficiaire pour commencer à créer votre réseau de succession.",
      "Dodaj beneficjenta, aby rozpocząć tworzenie sieci dziedziczenia.",
      "Aggiungi un beneficiario per iniziare a creare la tua rete ereditaria.",
    ],
    "A chronological record of actions performed in your LEGACY workspace.": [
      "Eine chronologische Aufzeichnung der in Ihrem LEGACY-Arbeitsbereich ausgeführten Aktionen.",
      "Een chronologisch overzicht van acties in uw LEGACY-werkruimte.",
      "Un historique chronologique des actions effectuées dans votre espace LEGACY.",
      "Chronologiczny zapis działań wykonanych w obszarze LEGACY.",
      "Un registro cronologico delle azioni svolte nell’area LEGACY.",
    ],
    "A chronological record of actions across the entire LEGACY platform.": [
      "Eine chronologische Aufzeichnung aller Aktionen auf der LEGACY-Plattform.",
      "Een chronologisch overzicht van alle activiteiten op het LEGACY-platform.",
      "Un historique chronologique des actions sur toute la plateforme LEGACY.",
      "Chronologiczny zapis działań na całej platformie LEGACY.",
      "Un registro cronologico delle attività sull’intera piattaforma LEGACY.",
    ],
    "A separate system-control workspace. You do not act as an owner, beneficiary, or lawyer.":
      [
        "Ein separater Arbeitsbereich zur Systemverwaltung. Sie handeln nicht als Eigentümer, Begünstigter oder Anwalt.",
        "Een aparte werkruimte voor systeembeheer. U handelt niet als eigenaar, begunstigde of advocaat.",
        "Un espace distinct de contrôle du système. Vous n’agissez pas en tant que propriétaire, bénéficiaire ou avocat.",
        "Oddzielny obszar kontroli systemu. Nie działasz jako właściciel, beneficjent ani prawnik.",
        "Uno spazio separato per il controllo del sistema. Non operi come proprietario, beneficiario o avvocato.",
      ],
    "Each asset has its own conditions. A transfer can proceed only after every required condition is satisfied.":
      [
        "Für jeden Vermögenswert gelten eigene Bedingungen. Eine Übertragung ist erst möglich, wenn alle erforderlichen Bedingungen erfüllt sind.",
        "Elk bezit heeft eigen voorwaarden. Overdracht kan pas plaatsvinden wanneer aan alle vereisten is voldaan.",
        "Chaque bien a ses propres conditions. Le transfert ne peut avoir lieu qu’une fois toutes les conditions requises remplies.",
        "Każdy składnik majątku ma własne warunki. Przekazanie może nastąpić dopiero po spełnieniu wszystkich wymaganych warunków.",
        "Ogni bene ha condizioni specifiche. Il trasferimento può avvenire solo dopo aver soddisfatto tutti i requisiti.",
      ],
    "A rule describes the conditions for a transfer. It does not itself transfer ownership or give anyone permission to bypass the request workflow.":
      [
        "Eine Regel beschreibt die Bedingungen einer Übertragung. Sie überträgt nicht selbst das Eigentum und erlaubt niemandem, den Antragsprozess zu umgehen.",
        "Een regel beschrijft de voorwaarden voor een overdracht. De regel draagt zelf geen eigendom over en geeft niemand toestemming om het aanvraagproces te omzeilen.",
        "Une règle décrit les conditions d’un transfert. Elle ne transfère pas elle-même la propriété et n’autorise personne à contourner la procédure de demande.",
        "Reguła określa warunki przekazania. Sama nie przenosi własności ani nie pozwala ominąć procedury wnioskowania.",
        "Una regola descrive le condizioni di un trasferimento. Non trasferisce la proprietà né consente di ignorare la procedura di richiesta.",
      ],
    "The beneficiary decision must be recorded before execution.": [
      "Die Entscheidung des Begünstigten muss vor der Ausführung dokumentiert werden.",
      "De beslissing van de begunstigde moet vóór uitvoering worden vastgelegd.",
      "La décision du bénéficiaire doit être enregistrée avant l’exécution.",
      "Decyzja beneficjenta musi zostać odnotowana przed wykonaniem transferu.",
      "La decisione del beneficiario deve essere registrata prima dell’esecuzione.",
    ],
    "The lawyer independently reviews the request and required evidence.": [
      "Der Anwalt prüft den Antrag und die erforderlichen Nachweise unabhängig.",
      "De advocaat beoordeelt het verzoek en het vereiste bewijs onafhankelijk.",
      "L’avocat examine indépendamment la demande et les justificatifs requis.",
      "Prawnik niezależnie weryfikuje wniosek i wymagane dokumenty.",
      "L’avvocato esamina in modo indipendente la richiesta e le prove richieste.",
    ],
    "Save Changes": [
      "Änderungen speichern",
      "Wijzigingen opslaan",
      "Enregistrer les modifications",
      "Zapisz zmiany",
      "Salva modifiche",
    ],
    "Change Password": [
      "Passwort ändern",
      "Wachtwoord wijzigen",
      "Modifier le mot de passe",
      "Zmień hasło",
      "Cambia password",
    ],
    "Current Password": [
      "Aktuelles Passwort",
      "Huidig wachtwoord",
      "Mot de passe actuel",
      "Obecne hasło",
      "Password attuale",
    ],
    "New Password": [
      "Neues Passwort",
      "Nieuw wachtwoord",
      "Nouveau mot de passe",
      "Nowe hasło",
      "Nuova password",
    ],
    "Confirm New Password": [
      "Neues Passwort bestätigen",
      "Nieuw wachtwoord bevestigen",
      "Confirmer le nouveau mot de passe",
      "Potwierdź nowe hasło",
      "Conferma la nuova password",
    ],
    "Sign Out": [
      "Abmelden",
      "Uitloggen",
      "Se déconnecter",
      "Wyloguj się",
      "Esci",
    ],
    "Print certificate": [
      "Zertifikat drucken",
      "Certificaat afdrukken",
      "Imprimer le certificat",
      "Drukuj certyfikat",
      "Stampa certificato",
    ],
    "Back to requests": [
      "Zurück zu den Anfragen",
      "Terug naar verzoeken",
      "Retour aux demandes",
      "Wróć do wniosków",
      "Torna alle richieste",
    ],
  });

  // Remaining page labels and fragments used by the role workspaces and guide.
  // Adds more phrases to localizedPhrases (de, nl, fr, pl, it).
  Object.assign(localizedPhrases, {
    "Check your dashboard.": [
      "Prüfen Sie Ihr Dashboard.",
      "Bekijk uw dashboard.",
      "Consultez votre tableau de bord.",
      "Sprawdź swój pulpit.",
      "Controlla la dashboard.",
    ],
    "Assign beneficiaries.": [
      "Weisen Sie Begünstigte zu.",
      "Wijs begunstigden toe.",
      "Attribuez les bénéficiaires.",
      "Przypisz beneficjentów.",
      "Assegna i beneficiari.",
    ],
    "Recent requests": [
      "Letzte Anfragen",
      "Recente verzoeken",
      "Demandes récentes",
      "Ostatnie wnioski",
      "Richieste recenti",
    ],
    "Recorded actions for accountability and traceability.": [
      "Erfasste Aktionen zur Rechenschaft und Nachverfolgbarkeit.",
      "Geregistreerde acties voor verantwoording en traceerbaarheid.",
      "Actions enregistrées pour assurer la responsabilité et la traçabilité.",
      "Zarejestrowane działania zapewniające rozliczalność i możliwość śledzenia.",
      "Azioni registrate per responsabilità e tracciabilità.",
    ],
    "Register assets.": [
      "Registrieren Sie Vermögenswerte.",
      "Registreer bezittingen.",
      "Enregistrez les biens.",
      "Zarejestruj aktywa.",
      "Registra i beni.",
    ],
    "Respond to approval steps.": [
      "Reagieren Sie auf Genehmigungsschritte.",
      "Reageer op goedkeuringsstappen.",
      "Répondez aux étapes d’approbation.",
      "Odpowiadaj na etapy zatwierdzania.",
      "Rispondi alle fasi di approvazione.",
    ],
    "Role-specific summary of the information you are allowed to see.": [
      "Rollenbezogene Zusammenfassung der Informationen, die Sie sehen dürfen.",
      "Rolspecifiek overzicht van de informatie die u mag bekijken.",
      "Résumé des informations accessibles selon votre rôle.",
      "Podsumowanie informacji dostępnych dla Twojej roli.",
      "Riepilogo delle informazioni che puoi visualizzare in base al ruolo.",
    ],
    "Total Requests": [
      "Anfragen insgesamt",
      "Totaal aantal verzoeken",
      "Nombre total de demandes",
      "Łączna liczba wniosków",
      "Richieste totali",
    ],
    "All submitted requests": [
      "Alle eingereichten Anfragen",
      "Alle ingediende verzoeken",
      "Toutes les demandes soumises",
      "Wszystkie złożone wnioski",
      "Tutte le richieste inviate",
    ],
    "Approved requests": [
      "Genehmigte Anfragen",
      "Goedgekeurde verzoeken",
      "Demandes approuvées",
      "Zatwierdzone wnioski",
      "Richieste approvate",
    ],
    "Rejected requests": [
      "Abgelehnte Anfragen",
      "Afgewezen verzoeken",
      "Demandes rejetées",
      "Odrzucone wnioski",
      "Richieste rifiutate",
    ],
    "Awaiting review": [
      "Warten auf Prüfung",
      "Wacht op beoordeling",
      "En attente d’examen",
      "Oczekuje na weryfikację",
      "In attesa di revisione",
    ],
    "Additional safeguard": [
      "Zusätzliche Schutzmaßnahme",
      "Extra beveiliging",
      "Mesure de protection supplémentaire",
      "Dodatkowe zabezpieczenie",
      "Misura di sicurezza aggiuntiva",
    ],
    "Bank accounts and investments": [
      "Bankkonten und Anlagen",
      "Bankrekeningen en beleggingen",
      "Comptes bancaires et placements",
      "Konta bankowe i inwestycje",
      "Conti bancari e investimenti",
    ],
    "Car or other vehicles": [
      "Auto oder andere Fahrzeuge",
      "Auto of andere voertuigen",
      "Voiture ou autres véhicules",
      "Samochód lub inne pojazdy",
      "Auto o altri veicoli",
    ],
    "House, apartment or property": [
      "Haus, Wohnung oder Immobilie",
      "Huis, appartement of onroerend goed",
      "Maison, appartement ou propriété",
      "Dom, mieszkanie lub nieruchomość",
      "Casa, appartamento o proprietà",
    ],
    "Financial Assets": [
      "Finanzielle Vermögenswerte",
      "Financiële bezittingen",
      "Actifs financiers",
      "Aktywa finansowe",
      "Attività finanziarie",
    ],
    "Death Certificate": [
      "Sterbeurkunde",
      "Overlijdensakte",
      "Acte de décès",
      "Akt zgonu",
      "Certificato di morte",
    ],
    "Beneficiary activation token": [
      "Aktivierungstoken des Begünstigten",
      "Activeringstoken voor begunstigde",
      "Jeton d’activation du bénéficiaire",
      "Token aktywacyjny beneficjenta",
      "Token di attivazione del beneficiario",
    ],
    "Lawyer activation token": [
      "Aktivierungstoken des Anwalts",
      "Activeringstoken voor advocaat",
      "Jeton d’activation de l’avocat",
      "Token aktywacyjny prawnika",
      "Token di attivazione dell’avvocato",
    ],
    "Lawyer email": [
      "E-Mail des Anwalts",
      "E-mailadres advocaat",
      "E-mail de l’avocat",
      "E-mail prawnika",
      "Email dell’avvocato",
    ],
    "Lawyer full name": [
      "Vollständiger Name des Anwalts",
      "Volledige naam advocaat",
      "Nom complet de l’avocat",
      "Imię i nazwisko prawnika",
      "Nome completo dell’avvocato",
    ],
    "Lawyer verification": [
      "Anwaltliche Prüfung",
      "Verificatie door advocaat",
      "Vérification par l’avocat",
      "Weryfikacja prawnika",
      "Verifica dell’avvocato",
    ],
    "Loading assets assigned to your account…": [
      "Ihrem Konto zugewiesene Vermögenswerte werden geladen …",
      "Bezittingen die aan uw account zijn toegewezen worden geladen…",
      "Chargement des biens attribués à votre compte…",
      "Ładowanie aktywów przypisanych do konta…",
      "Caricamento dei beni assegnati al tuo account…",
    ],
    "Loading your assets…": [
      "Ihre Vermögenswerte werden geladen …",
      "Uw bezittingen worden geladen…",
      "Chargement de vos biens…",
      "Ładowanie Twoich aktywów…",
      "Caricamento dei tuoi beni…",
    ],
    "Loading system data...": [
      "Systemdaten werden geladen …",
      "Systeemgegevens laden…",
      "Chargement des données système…",
      "Ładowanie danych systemowych…",
      "Caricamento dati di sistema…",
    ],
    "Loading…": [
      "Wird geladen …",
      "Laden…",
      "Chargement…",
      "Ładowanie…",
      "Caricamento…",
    ],
    "Loading assets...": [
      "Vermögenswerte werden geladen …",
      "Bezittingen laden…",
      "Chargement des biens…",
      "Ładowanie aktywów…",
      "Caricamento beni…",
    ],
    "People assigned to your assets": [
      "Personen, die Ihren Vermögenswerten zugewiesen sind",
      "Personen toegewezen aan uw bezittingen",
      "Personnes associées à vos biens",
      "Osoby przypisane do Twoich aktywów",
      "Persone assegnate ai tuoi beni",
    ],
    "Registered assets": [
      "Registrierte Vermögenswerte",
      "Geregistreerde bezittingen",
      "Biens enregistrés",
      "Zarejestrowane aktywa",
      "Beni registrati",
    ],
    "Related request ID (for beneficiary supporting documents)": [
      "Zugehörige Anfragen-ID (für Belege des Begünstigten)",
      "Bijbehorende verzoek-ID (voor bewijsstukken van de begunstigde)",
      "ID de demande associée (pour les justificatifs du bénéficiaire)",
      "ID powiązanego wniosku (dla dokumentów beneficjenta)",
      "ID richiesta associata (per i documenti del beneficiario)",
    ],
    "The information shown is loaded from your account session and permitted records.":
      [
        "Die angezeigten Informationen stammen aus Ihrer Kontositzung und den freigegebenen Datensätzen.",
        "De getoonde informatie wordt geladen uit uw accountsessie en toegestane gegevens.",
        "Les informations affichées proviennent de votre session et des données autorisées.",
        "Wyświetlane informacje pochodzą z sesji konta i dozwolonych danych.",
        "Le informazioni visualizzate provengono dalla sessione dell’account e dai dati consentiti.",
      ],
    "and configure the conditions for each asset, including required beneficiary approval and lawyer verification.":
      [
        "und konfigurieren Sie die Bedingungen für jeden Vermögenswert, einschließlich erforderlicher Zustimmung der Begünstigten und anwaltlicher Prüfung.",
        "en stel de voorwaarden voor elk bezit in, inclusief vereiste goedkeuring door begunstigden en verificatie door een advocaat.",
        "et configurez les conditions de chaque bien, notamment l’approbation requise des bénéficiaires et la vérification par l’avocat.",
        "i skonfiguruj warunki dla każdego aktywa, w tym wymaganą zgodę beneficjenta i weryfikację prawnika.",
        "e configura le condizioni per ogni bene, inclusa l’approvazione richiesta dei beneficiari e la verifica dell’avvocato.",
      ],
    "where the workflow asks for evidence, and monitor its review status.": [
      "wenn der Ablauf Nachweise verlangt, und verfolgen Sie deren Prüfstatus.",
      "waar het proces om bewijs vraagt, en volg de beoordelingsstatus.",
      "là où le processus demande des justificatifs, et suivez leur statut d’examen.",
      "tam, gdzie procedura wymaga dowodów, i monitoruj status ich weryfikacji.",
      "dove il flusso richiede prove e monitora lo stato della revisione.",
    ],
    ", add each asset, and provide accurate details and value.": [
      ", fügen Sie jeden Vermögenswert hinzu und geben Sie korrekte Angaben und Werte ein.",
      ", voeg elk bezit toe en geef de juiste gegevens en waarde op.",
      ", ajoutez chaque bien et indiquez des informations et une valeur exactes.",
      ", dodaj każde aktywo i podaj dokładne dane oraz wartość.",
      ", aggiungi ogni bene e inserisci dettagli e valore accurati.",
    ],
    ", select the relevant asset, explain the request, and provide the required information.":
      [
        ", wählen Sie den betreffenden Vermögenswert aus, erläutern Sie den Antrag und geben Sie die erforderlichen Informationen an.",
        ", selecteer het betreffende bezit, licht het verzoek toe en verstrek de vereiste informatie.",
        ", sélectionnez le bien concerné, expliquez la demande et fournissez les informations requises.",
        ", wybierz odpowiednie aktywo, opisz wniosek i podaj wymagane informacje.",
        ", seleziona il bene pertinente, spiega la richiesta e fornisci le informazioni richieste.",
      ],
    "Create Transfer Rule": [
      "Übertragungsregel erstellen",
      "Overdrachtsregel aanmaken",
      "Créer une règle de transfert",
      "Utwórz zasadę przekazania",
      "Crea regola di trasferimento",
    ],
    "Assign beneficiaries.": [
      "Weisen Sie Begünstigte zu.",
      "Wijs begunstigden toe.",
      "Attribuez les bénéficiaires.",
      "Przypisz beneficjentów.",
      "Assegna i beneficiari.",
    ],
    "LEGAL ASSIGNMENT": [
      "RECHTLICHE ZUWEISUNG",
      "JURIDISCHE TOEWIJZING",
      "ATTRIBUTION JURIDIQUE",
      "PRZYPISANIE PRAWNE",
      "ASSEGNAZIONE LEGALE",
    ],
    "REGISTERED BENEFICIARIES": [
      "REGISTRIERTE BEGÜNSTIGTE",
      "GEREGISTREERDE BEGUNSTIGDEN",
      "BÉNÉFICIAIRES ENREGISTRÉS",
      "ZAREJESTROWANI BENEFICJENCI",
      "BENEFICIARI REGISTRATI",
    ],
    "SECURE INVITATION": [
      "SICHERE EINLADUNG",
      "VEILIGE UITNODIGING",
      "INVITATION SÉCURISÉE",
      "BEZPIECZNE ZAPROSZENIE",
      "INVITO SICURO",
    ],
    "LEGACY WORKSPACE": [
      "LEGACY-ARBEITSBEREICH",
      "LEGACY-WERKRUIMTE",
      "ESPACE LEGACY",
      "OBSZAR LEGACY",
      "AREA LEGACY",
    ],
    "ACCOUNT SETTINGS": [
      "KONTOEINSTELLUNGEN",
      "ACCOUNTINSTELLINGEN",
      "PARAMÈTRES DU COMPTE",
      "USTAWIENIA KONTA",
      "IMPOSTAZIONI ACCOUNT",
    ],
    ACCOUNT: ["KONTO", "ACCOUNT", "COMPTE", "KONTO", "ACCOUNT"],
    "NEW TRANSFER RULE": [
      "NEUE ÜBERTRAGUNGSREGEL",
      "NIEUWE OVERDRACHTSREGEL",
      "NOUVELLE RÈGLE DE TRANSFERT",
      "NOWA ZASADA PRZEKAZANIA",
      "NUOVA REGOLA DI TRASFERIMENTO",
    ],
    "Ownership Transfer Certificate": [
      "Eigentumsübertragungszertifikat",
      "Certificaat van eigendomsoverdracht",
      "Certificat de transfert de propriété",
      "Certyfikat przeniesienia własności",
      "Certificato di trasferimento della proprietà",
    ],
    "System Audit Log": [
      "Systemprüfprotokoll",
      "Systeemauditlogboek",
      "Journal d’audit système",
      "Dziennik audytu systemu",
      "Registro di controllo del sistema",
    ],
    "Administrator Profile": [
      "Administratorprofil",
      "Beheerdersprofiel",
      "Profil administrateur",
      "Profil administratora",
      "Profilo amministratore",
    ],
    Administrator: [
      "Administrator",
      "Beheerder",
      "Administrateur",
      "Administrator",
      "Amministratore",
    ],
    "My Profile": [
      "Mein Profil",
      "Mijn profiel",
      "Mon profil",
      "Mój profil",
      "Il mio profilo",
    ],
    "Assets | LEGACY": [
      "Vermögenswerte | LEGACY",
      "Bezittingen | LEGACY",
      "Biens | LEGACY",
      "Aktywa | LEGACY",
      "Beni | LEGACY",
    ],
    "Beneficiaries | LEGACY": [
      "Begünstigte | LEGACY",
      "Begunstigden | LEGACY",
      "Bénéficiaires | LEGACY",
      "Beneficjenci | LEGACY",
      "Beneficiari | LEGACY",
    ],
    "Requests | LEGACY": [
      "Anfragen | LEGACY",
      "Verzoeken | LEGACY",
      "Demandes | LEGACY",
      "Wnioski | LEGACY",
      "Richieste | LEGACY",
    ],
    "Documents | LEGACY": [
      "Dokumente | LEGACY",
      "Documenten | LEGACY",
      "Documents | LEGACY",
      "Dokumenty | LEGACY",
      "Documenti | LEGACY",
    ],
    "Audit Log | LEGACY": [
      "Prüfprotokoll | LEGACY",
      "Auditlogboek | LEGACY",
      "Journal d’audit | LEGACY",
      "Dziennik audytu | LEGACY",
      "Registro di controllo | LEGACY",
    ],
    "Transfer Rules | LEGACY": [
      "Übertragungsregeln | LEGACY",
      "Overdrachtsregels | LEGACY",
      "Règles de transfert | LEGACY",
      "Zasady przekazania | LEGACY",
      "Regole di trasferimento | LEGACY",
    ],
    "Dashboard | LEGACY": [
      "Übersicht | LEGACY",
      "Dashboard | LEGACY",
      "Tableau de bord | LEGACY",
      "Pulpit | LEGACY",
      "Dashboard | LEGACY",
    ],
    "Login | LEGACY": [
      "Anmeldung | LEGACY",
      "Inloggen | LEGACY",
      "Connexion | LEGACY",
      "Logowanie | LEGACY",
      "Accesso | LEGACY",
    ],
    "How to Use LEGACY | LEGACY": [
      "LEGACY verwenden | LEGACY",
      "LEGACY gebruiken | LEGACY",
      "Utiliser LEGACY | LEGACY",
      "Jak korzystać z LEGACY | LEGACY",
      "Come usare LEGACY | LEGACY",
    ],
    "Create Transfer Rule | LEGACY": [
      "Übertragungsregel erstellen | LEGACY",
      "Overdrachtsregel aanmaken | LEGACY",
      "Créer une règle de transfert | LEGACY",
      "Utwórz zasadę przekazania | LEGACY",
      "Crea regola di trasferimento | LEGACY",
    ],
    "Ownership Transfer Certificate | LEGACY": [
      "Eigentumsübertragungszertifikat | LEGACY",
      "Certificaat van eigendomsoverdracht | LEGACY",
      "Certificat de transfert de propriété | LEGACY",
      "Certyfikat przeniesienia własności | LEGACY",
      "Certificato di trasferimento della proprietà | LEGACY",
    ],
    "Activate Account | LEGACY": [
      "Konto aktivieren | LEGACY",
      "Account activeren | LEGACY",
      "Activer le compte | LEGACY",
      "Aktywuj konto | LEGACY",
      "Attiva account | LEGACY",
    ],
    "System Audit Log | LEGACY": [
      "Systemprüfprotokoll | LEGACY",
      "Systeemauditlogboek | LEGACY",
      "Journal d’audit système | LEGACY",
      "Dziennik audytu systemu | LEGACY",
      "Registro di controllo del sistema | LEGACY",
    ],
    "Administrator Profile | LEGACY": [
      "Administratorprofil | LEGACY",
      "Beheerdersprofiel | LEGACY",
      "Profil administrateur | LEGACY",
      "Profil administratora | LEGACY",
      "Profilo amministratore | LEGACY",
    ],
    "LEGACY | Digital Inheritance": [
      "LEGACY | Digitales Erbe",
      "LEGACY | Digitale nalatenschap",
      "LEGACY | Héritage numérique",
      "LEGACY | Dziedzictwo cyfrowe",
      "LEGACY | Eredità digitale",
    ],
    "LEGACY © 2026 — Digital Inheritance Management": [
      "LEGACY © 2026 — Verwaltung digitaler Erbschaften",
      "LEGACY © 2026 — Beheer van digitale nalatenschappen",
      "LEGACY © 2026 — Gestion de l’héritage numérique",
      "LEGACY © 2026 — Zarządzanie dziedzictwem cyfrowym",
      "LEGACY © 2026 — Gestione dell’eredità digitale",
    ],
    "LEGACY ©️ 2026 — Digital Inheritance Management": [
      "LEGACY ©️ 2026 — Verwaltung digitaler Erbschaften",
      "LEGACY ©️ 2026 — Beheer van digitale nalatenschappen",
      "LEGACY ©️ 2026 — Gestion de l’héritage numérique",
      "LEGACY ©️ 2026 — Zarządzanie dziedzictwem cyfrowym",
      "LEGACY ©️ 2026 — Gestione dell’eredità digitale",
    ],
    "LEGACY · DIGITAL OWNERSHIP RECORD": [
      "LEGACY · DIGITALE EIGENTUMSAUFZEICHNUNG",
      "LEGACY · DIGITAAL EIGENDOMSREGISTER",
      "LEGACY · REGISTRE NUMÉRIQUE DE PROPRIÉTÉ",
      "LEGACY · CYFROWY REJESTR WŁASNOŚCI",
      "LEGACY · REGISTRO DIGITALE DI PROPRIETÀ",
    ],
    "DIGITAL INHERITANCE MANAGEMENT": [
      "VERWALTUNG DIGITALER ERBSCHAFTEN",
      "BEHEER VAN DIGITALE NALATENSCHAPPEN",
      "GESTION DE L’HÉRITAGE NUMÉRIQUE",
      "ZARZĄDZANIE DZIEDZICTWEM CYFROWYM",
      "GESTIONE DELL’EREDITÀ DIGITALE",
    ],
  });

  // Final compact labels and full sentences shared by pages and dynamically rendered tables.
  // Adds more phrases to localizedPhrases (de, nl, fr, pl, it).
  Object.assign(localizedPhrases, {
    Owner: [
      "Eigentümer",
      "Eigenaar",
      "Propriétaire",
      "Właściciel",
      "Proprietario",
    ],
    Request: ["Anfrage", "Verzoek", "Demande", "Wniosek", "Richiesta"],
    Asset: ["Vermögenswert", "Bezit", "Bien", "Aktywo", "Bene"],
    ID: ["ID", "ID", "ID", "ID", "ID"],
    Created: ["Erstellt", "Aangemaakt", "Créé", "Utworzono", "Creato"],
    Lawyers: ["Anwälte", "Advocaten", "Avocats", "Prawnicy", "Avvocati"],
    "My profile": [
      "Mein Profil",
      "Mijn profiel",
      "Mon profil",
      "Mój profil",
      "Il mio profilo",
    ],
    "Copy token": [
      "Token kopieren",
      "Token kopiëren",
      "Copier le jeton",
      "Kopiuj token",
      "Copia token",
    ],
    Supporting: [
      "Nachweise",
      "Ondersteunend",
      "Justificatifs",
      "Dokumenty potwierdzające",
      "Documenti di supporto",
    ],
    "Next Step →": [
      "Nächster Schritt →",
      "Volgende stap →",
      "Étape suivante →",
      "Następny krok →",
      "Passaggio successivo →",
    ],
    "← Back": ["← Zurück", "← Terug", "← Retour", "← Wstecz", "← Indietro"],
    "This page is connected to your authenticated LEGACY account. The information shown is loaded from your account session and permitted records.":
      [
        "Diese Seite ist mit Ihrem authentifizierten LEGACY-Konto verbunden. Die angezeigten Informationen stammen aus Ihrer Kontositzung und den freigegebenen Datensätzen.",
        "Deze pagina is gekoppeld aan uw geverifieerde LEGACY-account. De getoonde informatie wordt geladen uit uw accountsessie en toegestane gegevens.",
        "Cette page est liée à votre compte LEGACY authentifié. Les informations affichées proviennent de votre session et des données autorisées.",
        "Ta strona jest połączona z uwierzytelnionym kontem LEGACY. Wyświetlane informacje pochodzą z sesji konta i dozwolonych danych.",
        "Questa pagina è collegata al tuo account LEGACY autenticato. Le informazioni visualizzate provengono dalla sessione dell’account e dai dati consentiti.",
      ],
    "The information shown is loaded from your account session and permitted records.":
      [
        "Die angezeigten Informationen stammen aus Ihrer Kontositzung und den freigegebenen Datensätzen.",
        "De getoonde informatie wordt geladen uit uw accountsessie en toegestane gegevens.",
        "Les informations affichées proviennent de votre session et des données autorisées.",
        "Wyświetlane informacje pochodzą z sesji konta i dozwolonych danych.",
        "Le informazioni visualizzate provengono dalla sessione dell’account e dai dati consentiti.",
      ],
    "Do not execute a transfer until every approval and verification required by that asset's rules is complete.":
      [
        "Führen Sie keine Übertragung aus, bevor alle gemäß den Regeln des Vermögenswerts erforderlichen Genehmigungen und Prüfungen abgeschlossen sind.",
        "Voer geen overdracht uit voordat alle goedkeuringen en controles volgens de regels voor het bezit zijn afgerond.",
        "N’exécutez aucun transfert avant que toutes les approbations et vérifications prévues par les règles du bien soient terminées.",
        "Nie wykonuj transferu, dopóki nie zostaną uzyskane wszystkie zgody i weryfikacje wymagane przez zasady danego aktywa.",
        "Non eseguire il trasferimento finché non sono state completate tutte le approvazioni e verifiche previste dalle regole del bene.",
      ],
    "Add the people who may inherit and set each person's share. Check that the total allocation does not exceed 100%.":
      [
        "Fügen Sie mögliche Erben hinzu und legen Sie deren Anteile fest. Die Gesamtzuweisung darf 100 % nicht überschreiten.",
        "Voeg mogelijke erfgenamen toe en stel hun aandeel in. De totale verdeling mag niet hoger zijn dan 100%.",
        "Ajoutez les personnes susceptibles d’hériter et définissez leur part. La répartition totale ne doit pas dépasser 100 %.",
        "Dodaj osoby uprawnione do dziedziczenia i określ ich udziały. Łączny przydział nie może przekroczyć 100%.",
        "Aggiungi i possibili eredi e definisci la quota di ciascuno. La ripartizione totale non può superare il 100%.",
      ],
    "Required beneficiary approvals and the assigned lawyer's verification are recorded separately.":
      [
        "Erforderliche Zustimmungen der Begünstigten und die Prüfung des zugewiesenen Anwalts werden getrennt erfasst.",
        "Vereiste goedkeuringen van begunstigden en de verificatie door de toegewezen advocaat worden afzonderlijk vastgelegd.",
        "Les approbations requises des bénéficiaires et la vérification de l’avocat désigné sont enregistrées séparément.",
        "Wymagane zgody beneficjentów i weryfikacja przypisanego prawnika są rejestrowane oddzielnie.",
        "Le approvazioni richieste dei beneficiari e la verifica dell’avvocato assegnato vengono registrate separatamente.",
      ],
    "Important: a beneficiary cannot change an owner's transfer rules or execute a transfer unless the system explicitly grants that action.":
      [
        "Wichtig: Ein Begünstigter kann die Übertragungsregeln des Eigentümers nicht ändern oder eine Übertragung ausführen, sofern das System diese Aktion nicht ausdrücklich erlaubt.",
        "Belangrijk: een begunstigde kan de overdrachtsregels van de eigenaar niet wijzigen of een overdracht uitvoeren, tenzij het systeem die actie uitdrukkelijk toestaat.",
        "Important : un bénéficiaire ne peut pas modifier les règles de transfert du propriétaire ni exécuter un transfert, sauf autorisation explicite du système.",
        "Ważne: beneficjent nie może zmieniać zasad przekazania właściciela ani wykonywać transferu, chyba że system wyraźnie przyznaje takie uprawnienie.",
        "Importante: un beneficiario non può modificare le regole di trasferimento del proprietario né eseguire un trasferimento, a meno che il sistema non autorizzi esplicitamente tale azione.",
      ],
  });

  // Adds more phrases to localizedPhrases (de, nl, fr, pl, it).
  Object.assign(localizedPhrases, {
    Use: ["Verwenden", "Gebruik", "Utiliser", "Użyj", "Usa"],
    "Administrator | LEGACY": [
      "Administrator | LEGACY",
      "Beheerder | LEGACY",
      "Administrateur | LEGACY",
      "Administrator | LEGACY",
      "Amministratore | LEGACY",
    ],
    "My Profile | LEGACY": [
      "Mein Profil | LEGACY",
      "Mijn profiel | LEGACY",
      "Mon profil | LEGACY",
      "Mój profil | LEGACY",
      "Il mio profilo | LEGACY",
    ],
    "Activate Account | LEGACY": [
      "Konto aktivieren | LEGACY",
      "Account activeren | LEGACY",
      "Activer le compte | LEGACY",
      "Aktywuj konto | LEGACY",
      "Attiva account | LEGACY",
    ],
  });

  // متن جای‌نگهدار، aria-label، عنوان‌ها و راهنمای شناور هم در همه زبان‌ها ترجمه می‌شوند.
  // Adds more phrases to legacyThreePhrases (fa, ar, es).
  Object.assign(legacyThreePhrases, {
    "Enter full name": [
      "نام کامل را وارد کنید",
      "أدخل الاسم الكامل",
      "Introduce el nombre completo",
    ],
    "example@email.com": [
      "example@email.com",
      "example@email.com",
      "ejemplo@email.com",
    ],
    beneficiary: ["وارث", "مستفيد", "beneficiario"],
    lawyer: ["وکیل", "محامٍ", "abogado"],
    "Account statistics": [
      "آمار حساب",
      "إحصاءات الحساب",
      "Estadísticas de la cuenta",
    ],
    "e.g. Family Property": [
      "برای مثال: ملک خانوادگی",
      "مثال: عقار العائلة",
      "p. ej., propiedad familiar",
    ],
    "e.g. 150000": ["برای مثال: ۱۵۰۰۰۰", "مثال: ١٥٠٠٠٠", "p. ej., 150000"],
    "Additional information about this asset...": [
      "اطلاعات تکمیلی درباره این دارایی...",
      "معلومات إضافية حول هذا الأصل...",
      "Información adicional sobre este activo...",
    ],
    "e.g. 25": ["برای مثال: ۲۵", "مثال: ٢٥", "p. ej., 25"],
    "Enter asset ID": [
      "شناسه دارایی را وارد کنید",
      "أدخل معرّف الأصل",
      "Introduce el ID del activo",
    ],
    "Explain the purpose of your request...": [
      "هدف درخواست خود را توضیح دهید...",
      "اشرح الغرض من طلبك...",
      "Explica el propósito de tu solicitud...",
    ],
    "Platform highlights": [
      "ویژگی‌های برجسته پلتفرم",
      "أبرز مزايا المنصة",
      "Aspectos destacados de la plataforma",
    ],
    "Account access": [
      "دسترسی به حساب",
      "الوصول إلى الحساب",
      "Acceso a la cuenta",
    ],
    "At least 10 characters": [
      "حداقل ۱۰ نویسه",
      "١٠ أحرف على الأقل",
      "Al menos 10 caracteres",
    ],
    "e.g. Property ownership deed": [
      "برای مثال: سند مالکیت ملک",
      "مثال: سند ملكية العقار",
      "p. ej., escritura de propiedad",
    ],
    "Optional request number": [
      "شماره درخواست (اختیاری)",
      "رقم الطلب (اختياري)",
      "Número de solicitud opcional",
    ],
    "Add useful context (optional)": [
      "اطلاعات تکمیلی مفید (اختیاری)",
      "أضف سياقًا مفيدًا (اختياري)",
      "Añade contexto útil (opcional)",
    ],
    Details: ["جزئیات", "التفاصيل", "Detalles"],
    Action: ["اقدام", "الإجراء", "Acción"],
    Date: ["تاریخ", "التاريخ", "Fecha"],
    Status: ["وضعیت", "الحالة", "Estado"],
    Filter: ["فیلتر", "تصفية", "Filtro"],
    Dashboard: ["داشبورد", "لوحة التحكم", "Panel"],
    Documents: ["اسناد", "المستندات", "Documentos"],
    Password: ["رمز عبور", "كلمة المرور", "Contraseña"],
    Home: ["خانه", "الرئيسية", "Inicio"],
    Administrator: ["مدیر سامانه", "المسؤول", "Administrador"],
  });

  // Adds more phrases to localizedPhrases (de, nl, fr, pl, it).
  Object.assign(localizedPhrases, {
    "Enter full name": [
      "Vollständigen Namen eingeben",
      "Voer de volledige naam in",
      "Saisissez le nom complet",
      "Wpisz pełne imię i nazwisko",
      "Inserisci il nome completo",
    ],
    "example@email.com": [
      "beispiel@email.com",
      "voorbeeld@email.com",
      "exemple@email.com",
      "przyklad@email.com",
      "esempio@email.com",
    ],
    beneficiary: [
      "Begünstigter",
      "begunstigde",
      "bénéficiaire",
      "beneficjent",
      "beneficiario",
    ],
    lawyer: ["Anwalt", "advocaat", "avocat", "prawnik", "avvocato"],
    "Account statistics": [
      "Kontostatistik",
      "Accountstatistieken",
      "Statistiques du compte",
      "Statystyki konta",
      "Statistiche account",
    ],
    "e.g. Family Property": [
      "z. B. Familienimmobilie",
      "bijv. familiebezit",
      "ex. propriété familiale",
      "np. nieruchomość rodzinna",
      "es. proprietà di famiglia",
    ],
    "e.g. 150000": [
      "z. B. 150000",
      "bijv. 150000",
      "ex. 150000",
      "np. 150000",
      "es. 150000",
    ],
    "Additional information about this asset...": [
      "Zusätzliche Informationen zu diesem Vermögenswert...",
      "Aanvullende informatie over dit bezit...",
      "Informations supplémentaires sur cet actif...",
      "Dodatkowe informacje o tym aktywie...",
      "Informazioni aggiuntive su questo bene...",
    ],
    "e.g. 25": ["z. B. 25", "bijv. 25", "ex. 25", "np. 25", "es. 25"],
    "Enter asset ID": [
      "Vermögenswert-ID eingeben",
      "Voer de bezits-ID in",
      "Saisissez l’ID de l’actif",
      "Wpisz ID aktywa",
      "Inserisci l’ID del bene",
    ],
    "Explain the purpose of your request...": [
      "Erläutern Sie den Zweck Ihrer Anfrage...",
      "Leg het doel van uw verzoek uit...",
      "Expliquez l’objet de votre demande...",
      "Wyjaśnij cel swojego wniosku...",
      "Spiega lo scopo della tua richiesta...",
    ],
    "Platform highlights": [
      "Plattform-Highlights",
      "Platformhoogtepunten",
      "Points forts de la plateforme",
      "Najważniejsze funkcje platformy",
      "Punti di forza della piattaforma",
    ],
    "Account access": [
      "Kontozugriff",
      "Accounttoegang",
      "Accès au compte",
      "Dostęp do konta",
      "Accesso all’account",
    ],
    "At least 10 characters": [
      "Mindestens 10 Zeichen",
      "Minimaal 10 tekens",
      "Au moins 10 caractères",
      "Co najmniej 10 znaków",
      "Almeno 10 caratteri",
    ],
    "e.g. Property ownership deed": [
      "z. B. Eigentumsurkunde",
      "bijv. eigendomsakte",
      "ex. titre de propriété",
      "np. akt własności nieruchomości",
      "es. atto di proprietà",
    ],
    "Optional request number": [
      "Optionale Anfragenummer",
      "Optioneel verzoeknummer",
      "Numéro de demande facultatif",
      "Opcjonalny numer wniosku",
      "Numero richiesta facoltativo",
    ],
    "Add useful context (optional)": [
      "Nützlichen Kontext hinzufügen (optional)",
      "Voeg nuttige context toe (optioneel)",
      "Ajoutez un contexte utile (facultatif)",
      "Dodaj przydatny kontekst (opcjonalnie)",
      "Aggiungi contesto utile (facoltativo)",
    ],
    Details: ["Details", "Details", "Détails", "Szczegóły", "Dettagli"],
    Action: ["Aktion", "Actie", "Action", "Działanie", "Azione"],
    Date: ["Datum", "Datum", "Date", "Data", "Data"],
    Status: ["Status", "Status", "Statut", "Status", "Stato"],
    Filter: ["Filter", "Filter", "Filtrer", "Filtruj", "Filtra"],
    Dashboard: [
      "Übersicht",
      "Dashboard",
      "Tableau de bord",
      "Pulpit",
      "Dashboard",
    ],
    Documents: [
      "Dokumente",
      "Documenten",
      "Documents",
      "Dokumenty",
      "Documenti",
    ],
    Password: ["Passwort", "Wachtwoord", "Mot de passe", "Hasło", "Password"],
    Home: ["Startseite", "Home", "Accueil", "Strona główna", "Home"],
    Administrator: [
      "Administrator",
      "Beheerder",
      "Administrateur",
      "Administrator",
      "Amministratore",
    ],
  });

  // نام دارایی‌ها و گزینه‌های انتخاب آیکن هم ترجمه می‌شوند.
  // Adds more phrases to legacyThreePhrases (fa, ar, es).
  Object.assign(legacyThreePhrases, {
    house: ["خانه", "منزل", "casa"],
    vehicle: ["وسیله نقلیه", "مركبة", "vehículo"],
    financial: ["مالی", "مالي", "financiero"],
  });
  // Adds more phrases to localizedPhrases (de, nl, fr, pl, it).
  Object.assign(localizedPhrases, {
    house: ["Haus", "huis", "maison", "dom", "casa"],
    vehicle: ["Fahrzeug", "voertuig", "véhicule", "pojazd", "veicolo"],
    financial: [
      "finanziell",
      "financieel",
      "financier",
      "finansowy",
      "finanziario",
    ],
  });

  // برچسب‌های جدول، منو و وضعیت صفحه‌ها برای همه زبان‌ها تکمیل شده‌اند.
  // Adds more phrases to legacyThreePhrases (fa, ar, es).
  Object.assign(legacyThreePhrases, {
    Legal: ["حقوقی", "قانوني", "Legal"],
    "SESSION ACTIVE": ["نشست فعال", "الجلسة نشطة", "SESIÓN ACTIVA"],
    ACCOUNT: ["حساب", "الحساب", "CUENTA"],
    Details: ["جزئیات", "التفاصيل", "Detalles"],
    Action: ["اقدام", "الإجراء", "Acción"],
    Actions: ["اقدامات", "الإجراءات", "Acciones"],
    Date: ["تاریخ", "التاريخ", "Fecha"],
    Status: ["وضعیت", "الحالة", "Estado"],
    Filter: ["فیلتر", "تصفية", "Filtro"],
    Dashboard: ["داشبورد", "لوحة التحكم", "Panel"],
    Documents: ["اسناد", "المستندات", "Documentos"],
    Home: ["خانه", "الرئيسية", "Inicio"],
    Open: ["باز کردن", "فتح", "Abrir"],
    Conditions: ["شرایط", "الشروط", "Condiciones"],
    Description: ["توضیحات", "الوصف", "Descripción"],
    Email: ["ایمیل", "البريد الإلكتروني", "Correo electrónico"],
    Name: ["نام", "الاسم", "Nombre"],
    Accounts: ["حساب‌ها", "الحسابات", "Cuentas"],
    ID: ["شناسه", "المعرّف", "ID"],
  });
  // Adds more phrases to localizedPhrases (de, nl, fr, pl, it).
  Object.assign(localizedPhrases, {
    "Administrator | LEGACY": [
      "Administrator | LEGACY",
      "Beheerder | LEGACY",
      "Administrateur | LEGACY",
      "Administrator | LEGACY",
      "Amministratore | LEGACY",
    ],
    "Dashboard | LEGACY": [
      "Übersicht | LEGACY",
      "Dashboard | LEGACY",
      "Tableau de bord | LEGACY",
      "Pulpit | LEGACY",
      "Dashboard | LEGACY",
    ],
    "Documents | LEGACY": [
      "Dokumente | LEGACY",
      "Documenten | LEGACY",
      "Documents | LEGACY",
      "Dokumenty | LEGACY",
      "Documenti | LEGACY",
    ],
    "SESSION ACTIVE": [
      "SITZUNG AKTIV",
      "SESSIE ACTIEF",
      "SESSION ACTIVE",
      "SESJA AKTYWNA",
      "SESSIONE ATTIVA",
    ],
    ACCOUNT: ["KONTO", "ACCOUNT", "COMPTE", "KONTO", "ACCOUNT"],
    Details: ["Details", "Details", "Détails", "Szczegóły", "Dettagli"],
    Action: ["Aktion", "Actie", "Action", "Działanie", "Azione"],
    Actions: ["Aktionen", "Acties", "Actions", "Działania", "Azioni"],
    Date: ["Datum", "Datum", "Date", "Data", "Data"],
    Status: ["Status", "Status", "Statut", "Status", "Stato"],
    Filter: ["Filter", "Filter", "Filtrer", "Filtruj", "Filtra"],
    Dashboard: [
      "Übersicht",
      "Dashboard",
      "Tableau de bord",
      "Pulpit",
      "Dashboard",
    ],
    Documents: [
      "Dokumente",
      "Documenten",
      "Documents",
      "Dokumenty",
      "Documenti",
    ],
    Home: ["Startseite", "Home", "Accueil", "Strona główna", "Home"],
    Open: ["Öffnen", "Openen", "Ouvrir", "Otwórz", "Apri"],
    Conditions: [
      "Bedingungen",
      "Voorwaarden",
      "Conditions",
      "Warunki",
      "Condizioni",
    ],
    Description: [
      "Beschreibung",
      "Beschrijving",
      "Description",
      "Opis",
      "Descrizione",
    ],
    Email: ["E-Mail", "E-mail", "E-mail", "E-mail", "Email"],
    Name: ["Name", "Naam", "Nom", "Imię i nazwisko", "Nome"],
    Accounts: ["Konten", "Accounts", "Comptes", "Konta", "Account"],
    ID: ["ID", "ID", "ID", "ID", "ID"],
  });

  // پیام‌هایی که جاوااسکریپت در لحظه می‌سازد هم از واژه‌نامه ترجمه می‌شوند؛ اطلاعات شخصی مثل نام و ایمیل دست‌نخورده می‌مانند.
  // Adds more phrases to legacyThreePhrases (fa, ar, es).
  Object.assign(legacyThreePhrases, {
    "The passwords do not match.": [
      "رمزهای عبور یکسان نیستند.",
      "كلمتا المرور غير متطابقتين.",
      "Las contraseñas no coinciden.",
    ],
    "Use at least 12 characters.": [
      "حداقل از ۱۲ نویسه استفاده کنید.",
      "استخدم ١٢ حرفًا على الأقل.",
      "Usa al menos 12 caracteres.",
    ],
    "Activating account...": [
      "در حال فعال‌سازی حساب...",
      "جارٍ تفعيل الحساب...",
      "Activando la cuenta...",
    ],
    "Redirecting to login...": [
      "در حال انتقال به صفحه ورود...",
      "جارٍ تحويلك إلى تسجيل الدخول...",
      "Redirigiendo al inicio de sesión...",
    ],
    "Assigned Assets": [
      "دارایی‌های تخصیص‌یافته",
      "الأصول المخصصة",
      "Activos asignados",
    ],
    "Assets Under Your Legal Review": [
      "دارایی‌های تحت بررسی حقوقی شما",
      "الأصول الخاضعة لمراجعتك القانونية",
      "Activos bajo tu revisión legal",
    ],
    "Loading your assets...": [
      "در حال بارگذاری دارایی‌های شما...",
      "جارٍ تحميل أصولك...",
      "Cargando tus activos...",
    ],
    "Unnamed asset": ["دارایی بدون نام", "أصل بلا اسم", "Activo sin nombre"],
    "Registering asset...": [
      "در حال ثبت دارایی...",
      "جارٍ تسجيل الأصل...",
      "Registrando el activo...",
    ],
    "Select an asset": [
      "یک دارایی انتخاب کنید",
      "اختر أصلًا",
      "Selecciona un activo",
    ],
    "Select a beneficiary": [
      "یک وارث انتخاب کنید",
      "اختر مستفيدًا",
      "Selecciona un beneficiario",
    ],
    "Please select an asset.": [
      "لطفاً یک دارایی انتخاب کنید.",
      "يرجى اختيار أصل.",
      "Selecciona un activo.",
    ],
    "Saving assignment...": [
      "در حال ذخیره تخصیص...",
      "جارٍ حفظ التخصيص...",
      "Guardando la asignación...",
    ],
    "Beneficiaries on Assigned Assets": [
      "وارثان دارایی‌های تخصیص‌یافته",
      "المستفيدون في الأصول المخصصة",
      "Beneficiarios de activos asignados",
    ],
    "Other Beneficiaries": [
      "سایر وارثان",
      "مستفيدون آخرون",
      "Otros beneficiarios",
    ],
    "People assigned to assets for which you provide legal verification.": [
      "افرادی که به دارایی‌هایی تخصیص یافته‌اند که شما بررسی حقوقی آن‌ها را انجام می‌دهید.",
      "الأشخاص المعينون لأصول تقدم لها التحقق القانوني.",
      "Personas asignadas a activos cuya verificación legal realizas.",
    ],
    "Other beneficiaries who share at least one asset with you.": [
      "سایر وارثانی که دست‌کم در یک دارایی با شما مشترک هستند.",
      "المستفيدون الآخرون الذين يشاركونك أصلًا واحدًا على الأقل.",
      "Otros beneficiarios que comparten contigo al menos un activo.",
    ],
    "CONNECTED BENEFICIARIES": [
      "وارثان مرتبط",
      "المستفيدون المرتبطون",
      "BENEFICIARIOS CONECTADOS",
    ],
    "Connected Beneficiaries": [
      "وارثان مرتبط",
      "المستفيدون المرتبطون",
      "Beneficiarios conectados",
    ],
    "No activated beneficiaries yet. Pending invitations will appear here after the beneficiary activates their account.":
      [
        "هنوز هیچ وارثی فعال نشده است. پس از فعال‌سازی حساب وارث، دعوت‌نامه‌های در انتظار در اینجا نمایش داده می‌شوند.",
        "لا يوجد مستفيدون مفعّلون بعد. ستظهر الدعوات المعلقة هنا بعد تفعيل المستفيد لحسابه.",
        "Aún no hay beneficiarios activados. Las invitaciones pendientes aparecerán aquí cuando el beneficiario active su cuenta.",
      ],
    "No other beneficiaries are currently connected to assets assigned to your account.":
      [
        "در حال حاضر وارث دیگری به دارایی‌های تخصیص‌یافته به حساب شما مرتبط نیست.",
        "لا يوجد مستفيدون آخرون مرتبطون حاليًا بالأصول المخصصة لحسابك.",
        "Actualmente no hay otros beneficiarios vinculados a los activos asignados a tu cuenta.",
      ],
    "Creating beneficiary account...": [
      "در حال ایجاد حساب وارث...",
      "جارٍ إنشاء حساب المستفيد...",
      "Creando la cuenta del beneficiario...",
    ],
    Copied: ["کپی شد", "تم النسخ", "Copiado"],
    "Select and copy the token": [
      "توکن را انتخاب و کپی کنید",
      "حدد الرمز وانسخه",
      "Selecciona y copia el token",
    ],
    "No recent activities.": [
      "فعالیت اخیری وجود ندارد.",
      "لا توجد أنشطة حديثة.",
      "No hay actividades recientes.",
    ],
    "Activities are currently unavailable.": [
      "فعالیت‌ها در حال حاضر در دسترس نیستند.",
      "الأنشطة غير متاحة حاليًا.",
      "Las actividades no están disponibles actualmente.",
    ],
    "No requests found.": [
      "درخواستی یافت نشد.",
      "لم يتم العثور على طلبات.",
      "No se encontraron solicitudes.",
    ],
    "Awaiting administrator approval": [
      "در انتظار تأیید مدیر سامانه",
      "بانتظار موافقة المسؤول",
      "Pendiente de aprobación del administrador",
    ],
    "View certificate": ["مشاهده گواهی", "عرض الشهادة", "Ver certificado"],
    "Awaiting review": [
      "در انتظار بررسی",
      "بانتظار المراجعة",
      "Pendiente de revisión",
    ],
    Verified: ["تأییدشده", "تم التحقق", "Verificado"],
    "No actions available": [
      "اقدامی در دسترس نیست",
      "لا توجد إجراءات متاحة",
      "No hay acciones disponibles",
    ],
    "A rejection reason of at least five characters is required.": [
      "دلیل رد باید دست‌کم پنج نویسه داشته باشد.",
      "سبب الرفض يجب أن يتكون من خمسة أحرف على الأقل.",
      "El motivo del rechazo debe tener al menos cinco caracteres.",
    ],
    "Start reviewing this request?": [
      "بررسی این درخواست آغاز شود؟",
      "هل تريد بدء مراجعة هذا الطلب؟",
      "¿Quieres empezar a revisar esta solicitud?",
    ],
    "Verify this request?": [
      "این درخواست تأیید شود؟",
      "هل تريد التحقق من هذا الطلب؟",
      "¿Quieres verificar esta solicitud?",
    ],
    "Are you sure you want to execute this request?": [
      "آیا مطمئن هستید که می‌خواهید این درخواست را اجرا کنید؟",
      "هل أنت متأكد أنك تريد تنفيذ هذا الطلب؟",
      "¿Seguro que quieres ejecutar esta solicitud?",
    ],
    "Enter a valid asset ID.": [
      "شناسه معتبر دارایی را وارد کنید.",
      "أدخل معرّف أصل صالحًا.",
      "Introduce un ID de activo válido.",
    ],
    "Submitting...": ["در حال ثبت...", "جارٍ الإرسال...", "Enviando..."],
    "Submit Request": ["ثبت درخواست", "إرسال الطلب", "Enviar solicitud"],
    "Download private file": [
      "بارگیری فایل خصوصی",
      "تنزيل الملف الخاص",
      "Descargar archivo privado",
    ],
    "Open external reference": [
      "باز کردن مرجع خارجی",
      "فتح المرجع الخارجي",
      "Abrir referencia externa",
    ],
    "Mark reviewed": [
      "علامت‌گذاری به‌عنوان بررسی‌شده",
      "وضع علامة تمت المراجعة",
      "Marcar como revisado",
    ],
    "Review note (optional):": [
      "یادداشت بررسی (اختیاری):",
      "ملاحظة المراجعة (اختيارية):",
      "Nota de revisión (opcional):",
    ],
    Delete: ["حذف", "حذف", "Eliminar"],
    "Saving document...": [
      "در حال ذخیره سند...",
      "جارٍ حفظ المستند...",
      "Guardando documento...",
    ],
    "A request ID is required.": [
      "شناسه درخواست الزامی است.",
      "معرّف الطلب مطلوب.",
      "Se requiere un ID de solicitud.",
    ],
    "Your account information was loaded successfully.": [
      "اطلاعات حساب شما با موفقیت بارگذاری شد.",
      "تم تحميل معلومات حسابك بنجاح.",
      "La información de tu cuenta se cargó correctamente.",
    ],
    "Could not load your account information.": [
      "بارگذاری اطلاعات حساب شما ممکن نبود.",
      "تعذر تحميل معلومات حسابك.",
      "No se pudo cargar la información de tu cuenta.",
    ],
    "Dashboard loading failed": [
      "بارگذاری داشبورد ناموفق بود.",
      "فشل تحميل لوحة التحكم.",
      "No se pudo cargar el panel.",
    ],
    "Owner can edit": [
      "مالک می‌تواند ویرایش کند",
      "يمكن للمالك التعديل",
      "El propietario puede editar",
    ],
    "Read-only for your role": [
      "برای نقش شما فقط قابل مشاهده است",
      "للعرض فقط وفق دورك",
      "Solo lectura para tu función",
    ],
    "YOUR ASSIGNED ASSETS": [
      "دارایی‌های تخصیص‌یافته به شما",
      "الأصول المخصصة لك",
      "TUS ACTIVOS ASIGNADOS",
    ],
    "Choose an assigned asset": [
      "یک دارایی تخصیص‌یافته انتخاب کنید",
      "اختر أصلًا مخصصًا لك",
      "Elige un activo asignado",
    ],
    "Select an asset to inspect its conditions.": [
      "برای بررسی شرایط، یک دارایی انتخاب کنید.",
      "اختر أصلًا لفحص شروطه.",
      "Selecciona un activo para revisar sus condiciones.",
    ],
    "No assets are currently assigned to your account.": [
      "در حال حاضر هیچ دارایی به حساب شما تخصیص نیافته است.",
      "لا توجد أصول مخصصة لحسابك حاليًا.",
      "Actualmente no hay activos asignados a tu cuenta.",
    ],
    "Could not load assets assigned to your account.": [
      "بارگذاری دارایی‌های تخصیص‌یافته به حساب شما ممکن نبود.",
      "تعذر تحميل الأصول المخصصة لحسابك.",
      "No se pudieron cargar los activos asignados a tu cuenta.",
    ],
    "Could not load transfer conditions.": [
      "بارگذاری شرایط انتقال ممکن نبود.",
      "تعذر تحميل شروط النقل.",
      "No se pudieron cargar las condiciones de transferencia.",
    ],
    "You are viewing the owner-defined conditions for {{asset}}. These settings cannot be changed from your account.":
      [
        "شما شرایط تعیین‌شده توسط مالک برای {{asset}} را مشاهده می‌کنید. این تنظیمات از حساب شما قابل تغییر نیستند.",
        "أنت تعرض الشروط التي حددها المالك للأصل {{asset}}. لا يمكن تغيير هذه الإعدادات من حسابك.",
        "Estás viendo las condiciones definidas por el propietario para {{asset}}. No puedes cambiar estos ajustes desde tu cuenta.",
      ],
    "No lawyer has been assigned to this asset yet.": [
      "هنوز وکیلی به این دارایی تخصیص نیافته است.",
      "لم يتم تعيين محامٍ لهذا الأصل بعد.",
      "Todavía no se ha asignado ningún abogado a este activo.",
    ],
    Remove: ["حذف تخصیص", "إزالة", "Quitar"],
    "Transfer conditions saved.": [
      "شرایط انتقال ذخیره شد.",
      "تم حفظ شروط النقل.",
      "Se guardaron las condiciones de transferencia.",
    ],
    "Select a lawyer first.": [
      "ابتدا یک وکیل انتخاب کنید.",
      "اختر محاميًا أولًا.",
      "Selecciona primero un abogado.",
    ],
    "Could not load lawyers.": [
      "بارگذاری وکلا ممکن نبود.",
      "تعذر تحميل المحامين.",
      "No se pudieron cargar los abogados.",
    ],
    "Could not load assigned lawyers.": [
      "بارگذاری وکلای تخصیص‌یافته ممکن نبود.",
      "تعذر تحميل المحامين المعينين.",
      "No se pudieron cargar los abogados asignados.",
    ],
    "Could not assign lawyer.": [
      "تخصیص وکیل ممکن نبود.",
      "تعذر تعيين المحامي.",
      "No se pudo asignar al abogado.",
    ],
    "Could not remove lawyer.": [
      "حذف تخصیص وکیل ممکن نبود.",
      "تعذر إزالة المحامي.",
      "No se pudo quitar al abogado.",
    ],
    "No beneficiary or lawyer approval is required by the current switches. The owner must still review the request and the workflow must be followed.":
      [
        "طبق گزینه‌های فعلی، تأیید وارث یا وکیل الزامی نیست. با این حال مالک باید درخواست را بررسی کند و فرایند مربوطه باید رعایت شود.",
        "وفق الخيارات الحالية، لا يلزم اعتماد المستفيد أو المحامي. ومع ذلك يجب على المالك مراجعة الطلب واتباع سير العمل.",
        "Según las opciones actuales, no se requiere aprobación del beneficiario ni del abogado. Aun así, el propietario debe revisar la solicitud y seguirse el proceso.",
      ],
    "Before execution, the system must record {{checks}}.": [
      "پیش از اجرا، سامانه باید موارد زیر را ثبت کند: {{checks}}.",
      "قبل التنفيذ، يجب على النظام تسجيل ما يلي: {{checks}}.",
      "Antes de la ejecución, el sistema debe registrar lo siguiente: {{checks}}.",
    ],
    "approval from every other assigned beneficiary": [
      "تأیید همه وارثان دیگرِ تخصیص‌یافته",
      "موافقة جميع المستفيدين الآخرين المعينين",
      "la aprobación de todos los demás beneficiarios asignados",
    ],
    "the required beneficiary approval": [
      "تأیید الزامی وارث",
      "موافقة المستفيد المطلوبة",
      "la aprobación obligatoria del beneficiario",
    ],
    "independent verification by the assigned lawyer": [
      "بررسی مستقل توسط وکیل تخصیص‌یافته",
      "التحقق المستقل من المحامي المعين",
      "la verificación independiente del abogado asignado",
    ],
    "a verified death certificate": [
      "گواهی فوت تأییدشده",
      "شهادة وفاة تم التحقق منها",
      "un certificado de defunción verificado",
    ],
    "a verified identity document": [
      "مدرک هویتی تأییدشده",
      "وثيقة هوية تم التحقق منها",
      "un documento de identidad verificado",
    ],
    "administrator authorization for execution": [
      "مجوز مدیر سامانه برای اجرا",
      "إذن المسؤول بالتنفيذ",
      "la autorización del administrador para la ejecución",
    ],
    "A cooling-off period of {{days}} days must also pass.": [
      "همچنین باید دوره انتظار {{days}} روزه سپری شود.",
      "يجب أيضًا انقضاء فترة انتظار مدتها {{days}} يومًا.",
      "También debe transcurrir un período de espera de {{days}} días.",
    ],
  });

  // Adds more phrases to localizedPhrases (de, nl, fr, pl, it).
  Object.assign(localizedPhrases, {
    "The passwords do not match.": [
      "Die Passwörter stimmen nicht überein.",
      "De wachtwoorden komen niet overeen.",
      "Les mots de passe ne correspondent pas.",
      "Hasła nie są zgodne.",
      "Le password non corrispondono.",
    ],
    "Use at least 12 characters.": [
      "Verwenden Sie mindestens 12 Zeichen.",
      "Gebruik minimaal 12 tekens.",
      "Utilisez au moins 12 caractères.",
      "Użyj co najmniej 12 znaków.",
      "Usa almeno 12 caratteri.",
    ],
    "Activating account...": [
      "Konto wird aktiviert...",
      "Account wordt geactiveerd...",
      "Activation du compte...",
      "Aktywowanie konta...",
      "Attivazione account...",
    ],
    "Redirecting to login...": [
      "Weiterleitung zur Anmeldung...",
      "Doorverwijzen naar inloggen...",
      "Redirection vers la connexion...",
      "Przekierowanie do logowania...",
      "Reindirizzamento all’accesso...",
    ],
    "Assigned Assets": [
      "Zugewiesene Vermögenswerte",
      "Toegewezen bezittingen",
      "Actifs attribués",
      "Przypisane aktywa",
      "Beni assegnati",
    ],
    "Assets Under Your Legal Review": [
      "Vermögenswerte unter Ihrer rechtlichen Prüfung",
      "Bezittingen die u juridisch beoordeelt",
      "Actifs soumis à votre examen juridique",
      "Aktywa podlegające Twojej weryfikacji prawnej",
      "Beni sottoposti alla tua revisione legale",
    ],
    "Loading your assets...": [
      "Ihre Vermögenswerte werden geladen...",
      "Uw bezittingen worden geladen...",
      "Chargement de vos actifs...",
      "Ładowanie Twoich aktywów...",
      "Caricamento dei tuoi beni...",
    ],
    "Unnamed asset": [
      "Unbenannter Vermögenswert",
      "Naamloos bezit",
      "Actif sans nom",
      "Aktywo bez nazwy",
      "Bene senza nome",
    ],
    "Registering asset...": [
      "Vermögenswert wird registriert...",
      "Bezig met registreren van bezit...",
      "Enregistrement de l’actif...",
      "Rejestrowanie aktywa...",
      "Registrazione del bene...",
    ],
    "Select an asset": [
      "Vermögenswert auswählen",
      "Selecteer een bezit",
      "Sélectionner un actif",
      "Wybierz aktywo",
      "Seleziona un bene",
    ],
    "Select a beneficiary": [
      "Begünstigten auswählen",
      "Selecteer een begunstigde",
      "Sélectionner un bénéficiaire",
      "Wybierz beneficjenta",
      "Seleziona un beneficiario",
    ],
    "Please select an asset.": [
      "Bitte wählen Sie einen Vermögenswert aus.",
      "Selecteer een bezit.",
      "Veuillez sélectionner un actif.",
      "Wybierz aktywo.",
      "Seleziona un bene.",
    ],
    "Saving assignment...": [
      "Zuweisung wird gespeichert...",
      "Toewijzing wordt opgeslagen...",
      "Enregistrement de l’attribution...",
      "Zapisywanie przypisania...",
      "Salvataggio dell’assegnazione...",
    ],
    "Beneficiaries on Assigned Assets": [
      "Begünstigte zugewiesener Vermögenswerte",
      "Begunstigden van toegewezen bezittingen",
      "Bénéficiaires des actifs attribués",
      "Beneficjenci przypisanych aktywów",
      "Beneficiari dei beni assegnati",
    ],
    "Other Beneficiaries": [
      "Weitere Begünstigte",
      "Andere begunstigden",
      "Autres bénéficiaires",
      "Pozostali beneficjenci",
      "Altri beneficiari",
    ],
    "People assigned to assets for which you provide legal verification.": [
      "Personen, die Vermögenswerten zugewiesen sind, für die Sie die rechtliche Prüfung durchführen.",
      "Personen die zijn toegewezen aan bezittingen waarvoor u juridische verificatie uitvoert.",
      "Personnes affectées aux actifs pour lesquels vous effectuez une vérification juridique.",
      "Osoby przypisane do aktywów, które podlegają Twojej weryfikacji prawnej.",
      "Persone assegnate ai beni per i quali fornisci la verifica legale.",
    ],
    "Other beneficiaries who share at least one asset with you.": [
      "Weitere Begünstigte, die mindestens einen Vermögenswert mit Ihnen teilen.",
      "Andere begunstigden die minstens één bezit met u delen.",
      "Autres bénéficiaires qui partagent au moins un actif avec vous.",
      "Pozostali beneficjenci, którzy współdzielą z Tobą co najmniej jedno aktywo.",
      "Altri beneficiari che condividono con te almeno un bene.",
    ],
    "CONNECTED BENEFICIARIES": [
      "VERBUNDENE BEGÜNSTIGTE",
      "GEKOPPELDE BEGUNSTIGDEN",
      "BÉNÉFICIAIRES ASSOCIÉS",
      "POWIĄZANI BENEFICJENCI",
      "BENEFICIARI COLLEGATI",
    ],
    "Connected Beneficiaries": [
      "Verbundene Begünstigte",
      "Gekoppelde begunstigden",
      "Bénéficiaires associés",
      "Powiązani beneficjenci",
      "Beneficiari collegati",
    ],
    "No activated beneficiaries yet. Pending invitations will appear here after the beneficiary activates their account.":
      [
        "Noch keine Begünstigten aktiviert. Ausstehende Einladungen erscheinen hier, sobald der Begünstigte sein Konto aktiviert.",
        "Er zijn nog geen begunstigden geactiveerd. Openstaande uitnodigingen verschijnen hier zodra de begunstigde het account activeert.",
        "Aucun bénéficiaire n’est encore activé. Les invitations en attente apparaîtront ici lorsque le bénéficiaire activera son compte.",
        "Nie aktywowano jeszcze beneficjentów. Oczekujące zaproszenia pojawią się tutaj po aktywowaniu konta przez beneficjenta.",
        "Non ci sono ancora beneficiari attivati. Gli inviti in sospeso appariranno qui dopo l’attivazione dell’account del beneficiario.",
      ],
    "No other beneficiaries are currently connected to assets assigned to your account.":
      [
        "Derzeit sind keine weiteren Begünstigten mit den Ihrem Konto zugewiesenen Vermögenswerten verbunden.",
        "Er zijn momenteel geen andere begunstigden gekoppeld aan bezittingen die aan uw account zijn toegewezen.",
        "Aucun autre bénéficiaire n’est actuellement associé aux actifs attribués à votre compte.",
        "Obecnie żaden inny beneficjent nie jest powiązany z aktywami przypisanymi do Twojego konta.",
        "Al momento non ci sono altri beneficiari collegati ai beni assegnati al tuo account.",
      ],
    "Creating beneficiary account...": [
      "Begünstigtenkonto wird erstellt...",
      "Account van begunstigde wordt aangemaakt...",
      "Création du compte bénéficiaire...",
      "Tworzenie konta beneficjenta...",
      "Creazione account beneficiario...",
    ],
    Copied: ["Kopiert", "Gekopieerd", "Copié", "Skopiowano", "Copiato"],
    "Select and copy the token": [
      "Token auswählen und kopieren",
      "Selecteer en kopieer de token",
      "Sélectionnez et copiez le jeton",
      "Zaznacz i skopiuj token",
      "Seleziona e copia il token",
    ],
    "No recent activities.": [
      "Keine aktuellen Aktivitäten.",
      "Geen recente activiteiten.",
      "Aucune activité récente.",
      "Brak ostatnich działań.",
      "Nessuna attività recente.",
    ],
    "Activities are currently unavailable.": [
      "Aktivitäten sind derzeit nicht verfügbar.",
      "Activiteiten zijn momenteel niet beschikbaar.",
      "Les activités sont actuellement indisponibles.",
      "Aktywność jest obecnie niedostępna.",
      "Le attività non sono attualmente disponibili.",
    ],
    "No requests found.": [
      "Keine Anfragen gefunden.",
      "Geen verzoeken gevonden.",
      "Aucune demande trouvée.",
      "Nie znaleziono wniosków.",
      "Nessuna richiesta trovata.",
    ],
    "Awaiting administrator approval": [
      "Warten auf Genehmigung durch den Administrator",
      "Wacht op goedkeuring door de beheerder",
      "En attente de l’approbation de l’administrateur",
      "Oczekiwanie na zatwierdzenie administratora",
      "In attesa dell’approvazione dell’amministratore",
    ],
    "View certificate": [
      "Zertifikat anzeigen",
      "Certificaat bekijken",
      "Voir le certificat",
      "Wyświetl certyfikat",
      "Visualizza certificato",
    ],
    Verified: [
      "Verifiziert",
      "Geverifieerd",
      "Vérifié",
      "Zweryfikowano",
      "Verificato",
    ],
    "No actions available": [
      "Keine Aktionen verfügbar",
      "Geen acties beschikbaar",
      "Aucune action disponible",
      "Brak dostępnych działań",
      "Nessuna azione disponibile",
    ],
    "A rejection reason of at least five characters is required.": [
      "Ein Ablehnungsgrund mit mindestens fünf Zeichen ist erforderlich.",
      "Een afwijsreden van minimaal vijf tekens is vereist.",
      "Un motif de rejet d’au moins cinq caractères est requis.",
      "Wymagany jest powód odrzucenia o długości co najmniej pięciu znaków.",
      "È necessario un motivo di rifiuto di almeno cinque caratteri.",
    ],
    "Start reviewing this request?": [
      "Möchten Sie die Prüfung dieser Anfrage beginnen?",
      "Wilt u deze aanvraag gaan beoordelen?",
      "Voulez-vous commencer à examiner cette demande ?",
      "Czy rozpocząć weryfikację tego wniosku?",
      "Vuoi iniziare a esaminare questa richiesta?",
    ],
    "Verify this request?": [
      "Diese Anfrage verifizieren?",
      "Dit verzoek verifiëren?",
      "Vérifier cette demande ?",
      "Zweryfikować ten wniosek?",
      "Verificare questa richiesta?",
    ],
    "Are you sure you want to execute this request?": [
      "Möchten Sie diese Anfrage wirklich ausführen?",
      "Weet u zeker dat u dit verzoek wilt uitvoeren?",
      "Voulez-vous vraiment exécuter cette demande ?",
      "Czy na pewno chcesz wykonać ten wniosek?",
      "Sei sicuro di voler eseguire questa richiesta?",
    ],
    "Enter a valid asset ID.": [
      "Geben Sie eine gültige Vermögenswert-ID ein.",
      "Voer een geldige bezits-ID in.",
      "Saisissez un ID d’actif valide.",
      "Wpisz prawidłowy identyfikator aktywa.",
      "Inserisci un ID del bene valido.",
    ],
    "Submitting...": [
      "Wird gesendet...",
      "Bezig met verzenden...",
      "Envoi en cours...",
      "Wysyłanie...",
      "Invio in corso...",
    ],
    "Download private file": [
      "Private Datei herunterladen",
      "Privébestand downloaden",
      "Télécharger le fichier privé",
      "Pobierz plik prywatny",
      "Scarica il file privato",
    ],
    "Open external reference": [
      "Externe Referenz öffnen",
      "Externe verwijzing openen",
      "Ouvrir la référence externe",
      "Otwórz odnośnik zewnętrzny",
      "Apri riferimento esterno",
    ],
    "Mark reviewed": [
      "Als geprüft markieren",
      "Markeren als beoordeeld",
      "Marquer comme examiné",
      "Oznacz jako sprawdzone",
      "Segna come esaminato",
    ],
    "Review note (optional):": [
      "Prüfnotiz (optional):",
      "Beoordelingsnotitie (optioneel):",
      "Note de vérification (facultative) :",
      "Notatka z weryfikacji (opcjonalnie):",
      "Nota di revisione (facoltativa):",
    ],
    Delete: ["Löschen", "Verwijderen", "Supprimer", "Usuń", "Elimina"],
    "Saving document...": [
      "Dokument wird gespeichert...",
      "Document wordt opgeslagen...",
      "Enregistrement du document...",
      "Zapisywanie dokumentu...",
      "Salvataggio del documento...",
    ],
    "A request ID is required.": [
      "Eine Anfragen-ID ist erforderlich.",
      "Een verzoek-ID is vereist.",
      "Un ID de demande est requis.",
      "Wymagany jest identyfikator wniosku.",
      "È richiesto un ID della richiesta.",
    ],
    "Your account information was loaded successfully.": [
      "Ihre Kontoinformationen wurden erfolgreich geladen.",
      "Uw accountgegevens zijn succesvol geladen.",
      "Les informations de votre compte ont été chargées avec succès.",
      "Informacje o koncie zostały pomyślnie załadowane.",
      "Le informazioni del tuo account sono state caricate correttamente.",
    ],
    "Could not load your account information.": [
      "Ihre Kontoinformationen konnten nicht geladen werden.",
      "Uw accountgegevens konden niet worden geladen.",
      "Impossible de charger les informations de votre compte.",
      "Nie można załadować informacji o koncie.",
      "Impossibile caricare le informazioni dell’account.",
    ],
    "Dashboard loading failed": [
      "Das Dashboard konnte nicht geladen werden.",
      "Dashboard laden is mislukt.",
      "Échec du chargement du tableau de bord.",
      "Nie udało się załadować pulpitu.",
      "Caricamento della dashboard non riuscito.",
    ],
    "Owner can edit": [
      "Eigentümer kann bearbeiten",
      "Eigenaar kan bewerken",
      "Le propriétaire peut modifier",
      "Właściciel może edytować",
      "Il proprietario può modificare",
    ],
    "Read-only for your role": [
      "Für Ihre Rolle schreibgeschützt",
      "Alleen-lezen voor uw rol",
      "Lecture seule pour votre rôle",
      "Tylko do odczytu dla Twojej roli",
      "Sola lettura per il tuo ruolo",
    ],
    "YOUR ASSIGNED ASSETS": [
      "IHRE ZUGEWIESENEN VERMÖGENSWERTE",
      "UW TOEGEWEZEN BEZITTINGEN",
      "VOS ACTIFS ATTRIBUÉS",
      "PRZYPISANE CI AKTYWA",
      "I BENI ASSEGNATI",
    ],
    "Choose an assigned asset": [
      "Wählen Sie einen zugewiesenen Vermögenswert",
      "Kies een toegewezen bezit",
      "Choisissez un actif attribué",
      "Wybierz przypisane aktywo",
      "Scegli un bene assegnato",
    ],
    "Select an asset to inspect its conditions.": [
      "Wählen Sie einen Vermögenswert aus, um seine Bedingungen zu prüfen.",
      "Selecteer een bezit om de voorwaarden te bekijken.",
      "Sélectionnez un actif pour examiner ses conditions.",
      "Wybierz aktywo, aby sprawdzić jego warunki.",
      "Seleziona un bene per esaminarne le condizioni.",
    ],
    "No assets are currently assigned to your account.": [
      "Ihrem Konto sind derzeit keine Vermögenswerte zugewiesen.",
      "Er zijn momenteel geen bezittingen aan uw account toegewezen.",
      "Aucun actif n’est actuellement attribué à votre compte.",
      "Obecnie do Twojego konta nie przypisano żadnych aktywów.",
      "Al momento non sono assegnati beni al tuo account.",
    ],
    "Could not load assets assigned to your account.": [
      "Die Ihrem Konto zugewiesenen Vermögenswerte konnten nicht geladen werden.",
      "De aan uw account toegewezen bezittingen konden niet worden geladen.",
      "Impossible de charger les actifs attribués à votre compte.",
      "Nie można załadować aktywów przypisanych do konta.",
      "Impossibile caricare i beni assegnati al tuo account.",
    ],
    "Could not load transfer conditions.": [
      "Die Übertragungsbedingungen konnten nicht geladen werden.",
      "De overdrachtsvoorwaarden konden niet worden geladen.",
      "Impossible de charger les conditions de transfert.",
      "Nie można załadować warunków przekazania.",
      "Impossibile caricare le condizioni di trasferimento.",
    ],
    "You are viewing the owner-defined conditions for {{asset}}. These settings cannot be changed from your account.":
      [
        "Sie sehen die vom Eigentümer festgelegten Bedingungen für {{asset}}. Diese Einstellungen können nicht über Ihr Konto geändert werden.",
        "U bekijkt de door de eigenaar bepaalde voorwaarden voor {{asset}}. Deze instellingen kunnen niet via uw account worden gewijzigd.",
        "Vous consultez les conditions définies par le propriétaire pour {{asset}}. Ces paramètres ne peuvent pas être modifiés depuis votre compte.",
        "Wyświetlasz warunki określone przez właściciela dla {{asset}}. Nie możesz zmienić tych ustawień ze swojego konta.",
        "Stai visualizzando le condizioni definite dal proprietario per {{asset}}. Non puoi modificare queste impostazioni dal tuo account.",
      ],
    "No lawyer has been assigned to this asset yet.": [
      "Diesem Vermögenswert wurde noch kein Anwalt zugewiesen.",
      "Er is nog geen advocaat aan dit bezit toegewezen.",
      "Aucun avocat n’a encore été attribué à cet actif.",
      "Do tego aktywa nie przypisano jeszcze prawnika.",
      "A questo bene non è ancora stato assegnato un avvocato.",
    ],
    Remove: ["Entfernen", "Verwijderen", "Retirer", "Usuń", "Rimuovi"],
    "Transfer conditions saved.": [
      "Übertragungsbedingungen gespeichert.",
      "Overdrachtsvoorwaarden opgeslagen.",
      "Conditions de transfert enregistrées.",
      "Zapisano warunki przekazania.",
      "Condizioni di trasferimento salvate.",
    ],
    "Select a lawyer first.": [
      "Wählen Sie zuerst einen Anwalt aus.",
      "Selecteer eerst een advocaat.",
      "Sélectionnez d’abord un avocat.",
      "Najpierw wybierz prawnika.",
      "Seleziona prima un avvocato.",
    ],
    "Could not load lawyers.": [
      "Anwälte konnten nicht geladen werden.",
      "Advocaten konden niet worden geladen.",
      "Impossible de charger les avocats.",
      "Nie można załadować prawników.",
      "Impossibile caricare gli avvocati.",
    ],
    "Could not load assigned lawyers.": [
      "Zugewiesene Anwälte konnten nicht geladen werden.",
      "Toegewezen advocaten konden niet worden geladen.",
      "Impossible de charger les avocats attribués.",
      "Nie można załadować przypisanych prawników.",
      "Impossibile caricare gli avvocati assegnati.",
    ],
    "Could not assign lawyer.": [
      "Anwalt konnte nicht zugewiesen werden.",
      "Advocaat kon niet worden toegewezen.",
      "Impossible d’attribuer l’avocat.",
      "Nie można przypisać prawnika.",
      "Impossibile assegnare l’avvocato.",
    ],
    "Could not remove lawyer.": [
      "Anwalt konnte nicht entfernt werden.",
      "Advocaat kon niet worden verwijderd.",
      "Impossible de retirer l’avocat.",
      "Nie można usunąć prawnika.",
      "Impossibile rimuovere l’avvocato.",
    ],
    "No beneficiary or lawyer approval is required by the current switches. The owner must still review the request and the workflow must be followed.":
      [
        "Nach den aktuellen Einstellungen ist keine Zustimmung des Begünstigten oder Anwalts erforderlich. Der Eigentümer muss den Antrag dennoch prüfen und der Ablauf muss eingehalten werden.",
        "Volgens de huidige instellingen is geen goedkeuring van een begunstigde of advocaat vereist. De eigenaar moet het verzoek nog steeds beoordelen en de procedure moet worden gevolgd.",
        "Selon les paramètres actuels, aucune approbation du bénéficiaire ou de l’avocat n’est requise. Le propriétaire doit néanmoins examiner la demande et le processus doit être respecté.",
        "Przy obecnych ustawieniach zgoda beneficjenta ani prawnika nie jest wymagana. Właściciel nadal musi rozpatrzyć wniosek i należy przestrzegać procedury.",
        "Con le impostazioni attuali non è richiesta l’approvazione del beneficiario o dell’avvocato. Il proprietario deve comunque esaminare la richiesta e il flusso previsto deve essere rispettato.",
      ],
    "Before execution, the system must record {{checks}}.": [
      "Vor der Ausführung muss das System Folgendes erfassen: {{checks}}.",
      "Vóór uitvoering moet het systeem het volgende vastleggen: {{checks}}.",
      "Avant l’exécution, le système doit enregistrer les éléments suivants : {{checks}}.",
      "Przed wykonaniem system musi zarejestrować: {{checks}}.",
      "Prima dell’esecuzione, il sistema deve registrare quanto segue: {{checks}}.",
    ],
    "approval from every other assigned beneficiary": [
      "Zustimmung aller anderen zugewiesenen Begünstigten",
      "goedkeuring van alle andere toegewezen begunstigden",
      "l’approbation de tous les autres bénéficiaires attribués",
      "zgodę wszystkich pozostałych przypisanych beneficjentów",
      "l’approvazione di tutti gli altri beneficiari assegnati",
    ],
    "the required beneficiary approval": [
      "die erforderliche Zustimmung des Begünstigten",
      "de vereiste goedkeuring van de begunstigde",
      "l’approbation requise du bénéficiaire",
      "wymaganą zgodę beneficjenta",
      "l’approvazione richiesta del beneficiario",
    ],
    "independent verification by the assigned lawyer": [
      "unabhängige Prüfung durch den zugewiesenen Anwalt",
      "onafhankelijke verificatie door de toegewezen advocaat",
      "la vérification indépendante par l’avocat attribué",
      "niezależną weryfikację przypisanego prawnika",
      "la verifica indipendente dell’avvocato assegnato",
    ],
    "a verified death certificate": [
      "eine geprüfte Sterbeurkunde",
      "een geverifieerde overlijdensakte",
      "un certificat de décès vérifié",
      "zweryfikowany akt zgonu",
      "un certificato di morte verificato",
    ],
    "a verified identity document": [
      "ein geprüftes Identitätsdokument",
      "een geverifieerd identiteitsbewijs",
      "un document d’identité vérifié",
      "zweryfikowany dokument tożsamości",
      "un documento d’identità verificato",
    ],
    "administrator authorization for execution": [
      "Genehmigung der Ausführung durch den Administrator",
      "toestemming van de beheerder voor uitvoering",
      "l’autorisation d’exécution par l’administrateur",
      "autoryzację wykonania przez administratora",
      "l’autorizzazione all’esecuzione da parte dell’amministratore",
    ],
    "A cooling-off period of {{days}} days must also pass.": [
      "Zusätzlich muss eine Wartefrist von {{days}} Tagen verstreichen.",
      "Er moet ook een bedenktijd van {{days}} dagen verstrijken.",
      "Un délai de réflexion de {{days}} jours doit également s’écouler.",
      "Musi również upłynąć okres karencji wynoszący {{days}} dni.",
      "Deve inoltre trascorrere un periodo di attesa di {{days}} giorni.",
    ],
  });

  // پیام‌های موفقیت و خطایی که از API می‌آیند هم برای زبان‌های مختلف ترجمه شده‌اند.
  // Adds more phrases to legacyThreePhrases (fa, ar, es).
  Object.assign(legacyThreePhrases, {
    "Please log in first.": [
      "لطفاً ابتدا وارد شوید.",
      "يرجى تسجيل الدخول أولًا.",
      "Inicia sesión primero.",
    ],
    "You do not have permission to perform this action.": [
      "شما مجوز انجام این کار را ندارید.",
      "ليس لديك إذن لتنفيذ هذا الإجراء.",
      "No tienes permiso para realizar esta acción.",
    ],
    "Please provide a valid full name.": [
      "لطفاً نام کامل معتبری وارد کنید.",
      "يرجى إدخال اسم كامل صالح.",
      "Introduce un nombre completo válido.",
    ],
    "Please provide a valid email address.": [
      "لطفاً نشانی ایمیل معتبری وارد کنید.",
      "يرجى إدخال عنوان بريد إلكتروني صالح.",
      "Introduce una dirección de correo electrónico válida.",
    ],
    "An account already exists with this email.": [
      "از قبل حسابی با این ایمیل وجود دارد.",
      "يوجد حساب بالفعل بهذا البريد الإلكتروني.",
      "Ya existe una cuenta con este correo electrónico.",
    ],
    "Invitation is invalid or has expired.": [
      "دعوت‌نامه نامعتبر است یا منقضی شده است.",
      "الدعوة غير صالحة أو انتهت صلاحيتها.",
      "La invitación no es válida o ha caducado.",
    ],
    "Lawyer invitation created successfully.": [
      "دعوت‌نامه وکیل با موفقیت ایجاد شد.",
      "تم إنشاء دعوة المحامي بنجاح.",
      "La invitación para el abogado se creó correctamente.",
    ],
    "Lawyer account activated successfully.": [
      "حساب وکیل با موفقیت فعال شد.",
      "تم تفعيل حساب المحامي بنجاح.",
      "La cuenta del abogado se activó correctamente.",
    ],
    "Could not load lawyers.": [
      "بارگذاری وکلا ممکن نبود.",
      "تعذر تحميل المحامين.",
      "No se pudieron cargar los abogados.",
    ],
    "Invalid asset ID.": [
      "شناسه دارایی نامعتبر است.",
      "معرّف الأصل غير صالح.",
      "El ID del activo no es válido.",
    ],
    "Asset not found.": [
      "دارایی پیدا نشد.",
      "لم يتم العثور على الأصل.",
      "No se encontró el activo.",
    ],
    "Lawyer account not found.": [
      "حساب وکیل پیدا نشد.",
      "لم يتم العثور على حساب المحامي.",
      "No se encontró la cuenta del abogado.",
    ],
    "Lawyer assigned successfully.": [
      "وکیل با موفقیت تخصیص یافت.",
      "تم تعيين المحامي بنجاح.",
      "El abogado se asignó correctamente.",
    ],
    "This lawyer is already assigned to the asset.": [
      "این وکیل از قبل به این دارایی تخصیص یافته است.",
      "تم تعيين هذا المحامي لهذا الأصل بالفعل.",
      "Este abogado ya está asignado al activo.",
    ],
    "Lawyer removed successfully.": [
      "تخصیص وکیل با موفقیت حذف شد.",
      "تمت إزالة المحامي بنجاح.",
      "El abogado se eliminó correctamente.",
    ],
    "Could not load transfer rules.": [
      "بارگذاری قوانین انتقال ممکن نبود.",
      "تعذر تحميل قواعد النقل.",
      "No se pudieron cargar las reglas de transferencia.",
    ],
    "Transfer rules not found.": [
      "قوانین انتقال پیدا نشد.",
      "لم يتم العثور على قواعد النقل.",
      "No se encontraron las reglas de transferencia.",
    ],
    "Transfer rules saved successfully.": [
      "قوانین انتقال با موفقیت ذخیره شدند.",
      "تم حفظ قواعد النقل بنجاح.",
      "Las reglas de transferencia se guardaron correctamente.",
    ],
    "Could not load beneficiaries.": [
      "بارگذاری وارثان ممکن نبود.",
      "تعذر تحميل المستفيدين.",
      "No se pudieron cargar los beneficiarios.",
    ],
    "Please enter a valid name and email.": [
      "لطفاً نام و ایمیل معتبری وارد کنید.",
      "يرجى إدخال اسم وبريد إلكتروني صالحين.",
      "Introduce un nombre y un correo electrónico válidos.",
    ],
    "Name or email is too long.": [
      "نام یا ایمیل بیش از حد طولانی است.",
      "الاسم أو البريد الإلكتروني طويل جدًا.",
      "El nombre o el correo electrónico es demasiado largo.",
    ],
    "Beneficiary created. Share the activation token with them.": [
      "وارث ایجاد شد. توکن فعال‌سازی را با او به اشتراک بگذارید.",
      "تم إنشاء المستفيد. شارك معه رمز التفعيل.",
      "Beneficiario creado. Comparte con esa persona el token de activación.",
    ],
    "Could not create beneficiary account.": [
      "ایجاد حساب وارث ممکن نبود.",
      "تعذر إنشاء حساب المستفيد.",
      "No se pudo crear la cuenta del beneficiario.",
    ],
    "Invalid or expired activation token.": [
      "توکن فعال‌سازی نامعتبر است یا منقضی شده است.",
      "رمز التفعيل غير صالح أو انتهت صلاحيته.",
      "El token de activación no es válido o ha caducado.",
    ],
    "This activation token is no longer valid.": [
      "این توکن فعال‌سازی دیگر معتبر نیست.",
      "رمز التفعيل هذا لم يعد صالحًا.",
      "Este token de activación ya no es válido.",
    ],
    "Your account has been activated. You can now log in.": [
      "حساب شما فعال شد. اکنون می‌توانید وارد شوید.",
      "تم تفعيل حسابك. يمكنك تسجيل الدخول الآن.",
      "Tu cuenta se ha activado. Ya puedes iniciar sesión.",
    ],
    "Could not activate account.": [
      "فعال‌سازی حساب ممکن نبود.",
      "تعذر تفعيل الحساب.",
      "No se pudo activar la cuenta.",
    ],
    "Could not load documents.": [
      "بارگذاری اسناد ممکن نبود.",
      "تعذر تحميل المستندات.",
      "No se pudieron cargar los documentos.",
    ],
    "Enter a document title (max 120 characters).": [
      "عنوان سند را وارد کنید (حداکثر ۱۲۰ نویسه).",
      "أدخل عنوان المستند (بحد أقصى ١٢٠ حرفًا).",
      "Introduce el título del documento (máximo 120 caracteres).",
    ],
    "Only PDF, JPEG and PNG files are accepted.": [
      "فقط فایل‌های PDF، JPEG و PNG پذیرفته می‌شوند.",
      "تُقبل ملفات PDF وJPEG وPNG فقط.",
      "Solo se aceptan archivos PDF, JPEG y PNG.",
    ],
    "File is empty or exceeds the 5 MB limit.": [
      "فایل خالی است یا از محدودیت ۵ مگابایت بیشتر است.",
      "الملف فارغ أو يتجاوز حد ٥ ميغابايت.",
      "El archivo está vacío o supera el límite de 5 MB.",
    ],
    "The file content does not match its declared type.": [
      "محتوای فایل با نوع اعلام‌شده آن مطابقت ندارد.",
      "محتوى الملف لا يتطابق مع نوعه المعلن.",
      "El contenido del archivo no coincide con el tipo declarado.",
    ],
    "Document uploaded privately.": [
      "سند به‌صورت خصوصی بارگذاری شد.",
      "تم تحميل المستند بشكل خاص.",
      "El documento se subió de forma privada.",
    ],
    "Document record added.": [
      "سابقه سند اضافه شد.",
      "تمت إضافة سجل المستند.",
      "Se añadió el registro del documento.",
    ],
    "Document marked as reviewed.": [
      "سند به‌عنوان بررسی‌شده علامت‌گذاری شد.",
      "تم وضع علامة تمت مراجعة المستند.",
      "El documento se marcó como revisado.",
    ],
    "Document deleted.": [
      "سند حذف شد.",
      "تم حذف المستند.",
      "Se eliminó el documento.",
    ],
    "Could not save the document.": [
      "ذخیره سند ممکن نبود.",
      "تعذر حفظ المستند.",
      "No se pudo guardar el documento.",
    ],
    "Could not add the document.": [
      "افزودن سند ممکن نبود.",
      "تعذرت إضافة المستند.",
      "No se pudo añadir el documento.",
    ],
    "Could not delete document.": [
      "حذف سند ممکن نبود.",
      "تعذر حذف المستند.",
      "No se pudo eliminar el documento.",
    ],
    "Please select a valid asset.": [
      "لطفاً دارایی معتبری انتخاب کنید.",
      "يرجى اختيار أصل صالح.",
      "Selecciona un activo válido.",
    ],
    "Please provide a request description between 10 and 1000 characters.": [
      "لطفاً توضیحی بین ۱۰ تا ۱۰۰۰ نویسه برای درخواست وارد کنید.",
      "يرجى تقديم وصف للطلب يتراوح بين ١٠ و١٠٠٠ حرف.",
      "Proporciona una descripción de la solicitud de entre 10 y 1000 caracteres.",
    ],
    "You are not assigned to this asset.": [
      "این دارایی به شما تخصیص نیافته است.",
      "هذا الأصل غير مخصص لك.",
      "Este activo no está asignado a ti.",
    ],
    "Your assigned share has already been transferred.": [
      "سهم تخصیص‌یافته به شما قبلاً منتقل شده است.",
      "تم نقل حصتك المخصصة بالفعل.",
      "Tu parte asignada ya se ha transferido.",
    ],
    "You already have an active request for this asset.": [
      "شما از قبل درخواست فعالی برای این دارایی دارید.",
      "لديك بالفعل طلب نشط لهذا الأصل.",
      "Ya tienes una solicitud activa para este activo.",
    ],
    "Request submitted successfully.": [
      "درخواست با موفقیت ثبت شد.",
      "تم تقديم الطلب بنجاح.",
      "La solicitud se envió correctamente.",
    ],
    "Could not submit request.": [
      "ثبت درخواست ممکن نبود.",
      "تعذر تقديم الطلب.",
      "No se pudo enviar la solicitud.",
    ],
    "You cannot approve your own request.": [
      "شما نمی‌توانید درخواست خودتان را تأیید کنید.",
      "لا يمكنك الموافقة على طلبك بنفسك.",
      "No puedes aprobar tu propia solicitud.",
    ],
    "Only another named beneficiary may approve this request.": [
      "فقط وارث دیگری که نامش ثبت شده است می‌تواند این درخواست را تأیید کند.",
      "يمكن لمستفيد آخر مسمى فقط الموافقة على هذا الطلب.",
      "Solo otro beneficiario designado puede aprobar esta solicitud.",
    ],
    "No approval is required from your account for this request.": [
      "برای این درخواست تأییدی از حساب شما لازم نیست.",
      "لا يلزم الحصول على موافقة من حسابك لهذا الطلب.",
      "Esta solicitud no requiere aprobación de tu cuenta.",
    ],
    "You have already decided this approval.": [
      "شما قبلاً درباره این تأیید تصمیم گرفته‌اید.",
      "لقد اتخذت قرارك بشأن هذه الموافقة بالفعل.",
      "Ya has tomado una decisión sobre esta aprobación.",
    ],
    "Your independent consent was {{decision}}.": [
      "تصمیم مستقل شما: {{decision}}.",
      "كان قرارك المستقل: {{decision}}.",
      "Tu consentimiento independiente fue: {{decision}}.",
    ],
    "Only pending requests can enter review.": [
      "فقط درخواست‌های در انتظار می‌توانند وارد مرحله بررسی شوند.",
      "يمكن نقل الطلبات المعلقة فقط إلى مرحلة المراجعة.",
      "Solo las solicitudes pendientes pueden pasar a revisión.",
    ],
    "Start the review before approving.": [
      "پیش از تأیید، بررسی را آغاز کنید.",
      "ابدأ المراجعة قبل الموافقة.",
      "Inicia la revisión antes de aprobar.",
    ],
    "Required independent beneficiary approvals are still pending or rejected.":
      [
        "تأییدهای مستقل الزامی وارثان هنوز در انتظار هستند یا رد شده‌اند.",
        "لا تزال موافقات المستفيدين المستقلة المطلوبة معلقة أو مرفوضة.",
        "Las aprobaciones independientes obligatorias de los beneficiarios siguen pendientes o han sido rechazadas.",
      ],
    "Required supporting documents must be uploaded and verified first.": [
      "ابتدا باید مدارک پشتیبان الزامی بارگذاری و تأیید شوند.",
      "يجب أولًا تحميل المستندات الداعمة المطلوبة والتحقق منها.",
      "Primero deben cargarse y verificarse los documentos justificativos obligatorios.",
    ],
    "Request moved to {{status}}.": [
      "وضعیت درخواست به {{status}} تغییر کرد.",
      "تم نقل الطلب إلى الحالة {{status}}.",
      "La solicitud pasó al estado {{status}}.",
    ],
    "Only owner-approved requests can be verified.": [
      "فقط درخواست‌های تأییدشده توسط مالک قابل بررسی هستند.",
      "يمكن التحقق من الطلبات التي وافق عليها المالك فقط.",
      "Solo se pueden verificar las solicitudes aprobadas por el propietario.",
    ],
    "Lawyer verification is not required for this asset.": [
      "برای این دارایی بررسی وکیل الزامی نیست.",
      "لا يلزم تحقق المحامي لهذا الأصل.",
      "La verificación del abogado no es necesaria para este activo.",
    ],
    "This request has already been verified.": [
      "این درخواست قبلاً تأیید شده است.",
      "تم التحقق من هذا الطلب بالفعل.",
      "Esta solicitud ya ha sido verificada.",
    ],
    "Request verified successfully.": [
      "درخواست با موفقیت تأیید شد.",
      "تم التحقق من الطلب بنجاح.",
      "La solicitud se verificó correctamente.",
    ],
    "Independent beneficiary approval is still required.": [
      "تأیید مستقل وارث همچنان الزامی است.",
      "لا تزال موافقة المستفيد المستقلة مطلوبة.",
      "La aprobación independiente del beneficiario sigue siendo necesaria.",
    ],
    "Lawyer verification is still required.": [
      "بررسی وکیل همچنان الزامی است.",
      "لا يزال تحقق المحامي مطلوبًا.",
      "La verificación del abogado sigue siendo necesaria.",
    ],
    "Required documents have not been verified.": [
      "مدارک الزامی هنوز تأیید نشده‌اند.",
      "لم يتم التحقق من المستندات المطلوبة.",
      "Los documentos obligatorios aún no se han verificado.",
    ],
    "Ownership transferred and certificate issued.": [
      "مالکیت منتقل شد و گواهی صادر شد.",
      "تم نقل الملكية وإصدار الشهادة.",
      "La propiedad se transfirió y se emitió el certificado.",
    ],
    "Could not complete ownership transfer.": [
      "تکمیل انتقال مالکیت ممکن نبود.",
      "تعذر إكمال نقل الملكية.",
      "No se pudo completar la transferencia de propiedad.",
    ],
  });

  // Adds more phrases to localizedPhrases (de, nl, fr, pl, it).
  Object.assign(localizedPhrases, {
    "Please log in first.": [
      "Bitte melden Sie sich zuerst an.",
      "Log eerst in.",
      "Veuillez d’abord vous connecter.",
      "Najpierw się zaloguj.",
      "Accedi prima.",
    ],
    "You do not have permission to perform this action.": [
      "Sie sind nicht berechtigt, diese Aktion auszuführen.",
      "U hebt geen toestemming om deze actie uit te voeren.",
      "Vous n’êtes pas autorisé à effectuer cette action.",
      "Nie masz uprawnień do wykonania tej czynności.",
      "Non hai il permesso di eseguire questa azione.",
    ],
    "Please provide a valid full name.": [
      "Geben Sie einen gültigen vollständigen Namen ein.",
      "Voer een geldige volledige naam in.",
      "Veuillez saisir un nom complet valide.",
      "Podaj prawidłowe imię i nazwisko.",
      "Inserisci un nome completo valido.",
    ],
    "Please provide a valid email address.": [
      "Geben Sie eine gültige E-Mail-Adresse ein.",
      "Voer een geldig e-mailadres in.",
      "Veuillez saisir une adresse e-mail valide.",
      "Podaj prawidłowy adres e-mail.",
      "Inserisci un indirizzo email valido.",
    ],
    "An account already exists with this email.": [
      "Für diese E-Mail-Adresse besteht bereits ein Konto.",
      "Er bestaat al een account met dit e-mailadres.",
      "Un compte existe déjà avec cette adresse e-mail.",
      "Konto z tym adresem e-mail już istnieje.",
      "Esiste già un account con questa email.",
    ],
    "Invitation is invalid or has expired.": [
      "Die Einladung ist ungültig oder abgelaufen.",
      "De uitnodiging is ongeldig of verlopen.",
      "L’invitation est invalide ou a expiré.",
      "Zaproszenie jest nieprawidłowe lub wygasło.",
      "L’invito non è valido o è scaduto.",
    ],
    "Lawyer invitation created successfully.": [
      "Anwalts-Einladung erfolgreich erstellt.",
      "Advocatenuitnodiging succesvol aangemaakt.",
      "Invitation de l’avocat créée avec succès.",
      "Zaproszenie dla prawnika utworzono pomyślnie.",
      "Invito per l’avvocato creato correttamente.",
    ],
    "Lawyer account activated successfully.": [
      "Anwaltskonto erfolgreich aktiviert.",
      "Advocatenaccount succesvol geactiveerd.",
      "Compte avocat activé avec succès.",
      "Konto prawnika aktywowano pomyślnie.",
      "Account avvocato attivato correttamente.",
    ],
    "Asset not found.": [
      "Vermögenswert nicht gefunden.",
      "Bezit niet gevonden.",
      "Actif introuvable.",
      "Nie znaleziono aktywa.",
      "Bene non trovato.",
    ],
    "Lawyer assigned successfully.": [
      "Anwalt erfolgreich zugewiesen.",
      "Advocaat succesvol toegewezen.",
      "Avocat attribué avec succès.",
      "Prawnika przypisano pomyślnie.",
      "Avvocato assegnato correttamente.",
    ],
    "This lawyer is already assigned to the asset.": [
      "Dieser Anwalt ist dem Vermögenswert bereits zugewiesen.",
      "Deze advocaat is al aan het bezit toegewezen.",
      "Cet avocat est déjà attribué à cet actif.",
      "Ten prawnik jest już przypisany do aktywa.",
      "Questo avvocato è già assegnato al bene.",
    ],
    "Lawyer removed successfully.": [
      "Anwalt erfolgreich entfernt.",
      "Advocaat succesvol verwijderd.",
      "Avocat retiré avec succès.",
      "Prawnika usunięto pomyślnie.",
      "Avvocato rimosso correttamente.",
    ],
    "Transfer rules not found.": [
      "Keine Übertragungsregeln gefunden.",
      "Overdrachtsregels niet gevonden.",
      "Règles de transfert introuvables.",
      "Nie znaleziono zasad przekazania.",
      "Regole di trasferimento non trovate.",
    ],
    "Transfer rules saved successfully.": [
      "Übertragungsregeln erfolgreich gespeichert.",
      "Overdrachtsregels succesvol opgeslagen.",
      "Règles de transfert enregistrées avec succès.",
      "Zasady przekazania zapisano pomyślnie.",
      "Regole di trasferimento salvate correttamente.",
    ],
    "Could not load beneficiaries.": [
      "Begünstigte konnten nicht geladen werden.",
      "Begunstigden konden niet worden geladen.",
      "Impossible de charger les bénéficiaires.",
      "Nie można załadować beneficjentów.",
      "Impossibile caricare i beneficiari.",
    ],
    "Please enter a valid name and email.": [
      "Geben Sie einen gültigen Namen und eine gültige E-Mail-Adresse ein.",
      "Voer een geldige naam en e-mailadres in.",
      "Veuillez saisir un nom et une adresse e-mail valides.",
      "Podaj prawidłowe imię i adres e-mail.",
      "Inserisci un nome e un’email validi.",
    ],
    "Name or email is too long.": [
      "Name oder E-Mail-Adresse ist zu lang.",
      "Naam of e-mailadres is te lang.",
      "Le nom ou l’adresse e-mail est trop long.",
      "Imię lub adres e-mail jest za długi.",
      "Il nome o l’email è troppo lungo.",
    ],
    "Beneficiary created. Share the activation token with them.": [
      "Begünstigter erstellt. Teilen Sie das Aktivierungstoken mit ihm.",
      "Begunstigde aangemaakt. Deel de activeringstoken met deze persoon.",
      "Bénéficiaire créé. Partagez le jeton d’activation avec cette personne.",
      "Beneficjenta utworzono. Udostępnij mu token aktywacyjny.",
      "Beneficiario creato. Condividi il token di attivazione.",
    ],
    "Could not create beneficiary account.": [
      "Begünstigtenkonto konnte nicht erstellt werden.",
      "Account van begunstigde kon niet worden aangemaakt.",
      "Impossible de créer le compte bénéficiaire.",
      "Nie można utworzyć konta beneficjenta.",
      "Impossibile creare l’account del beneficiario.",
    ],
    "Invalid or expired activation token.": [
      "Aktivierungstoken ist ungültig oder abgelaufen.",
      "Activeringstoken is ongeldig of verlopen.",
      "Le jeton d’activation est invalide ou expiré.",
      "Token aktywacyjny jest nieprawidłowy lub wygasł.",
      "Il token di attivazione non è valido o è scaduto.",
    ],
    "This activation token is no longer valid.": [
      "Dieses Aktivierungstoken ist nicht mehr gültig.",
      "Deze activeringstoken is niet langer geldig.",
      "Ce jeton d’activation n’est plus valide.",
      "Ten token aktywacyjny nie jest już ważny.",
      "Questo token di attivazione non è più valido.",
    ],
    "Your account has been activated. You can now log in.": [
      "Ihr Konto wurde aktiviert. Sie können sich jetzt anmelden.",
      "Uw account is geactiveerd. U kunt nu inloggen.",
      "Votre compte a été activé. Vous pouvez maintenant vous connecter.",
      "Twoje konto zostało aktywowane. Możesz się teraz zalogować.",
      "Il tuo account è stato attivato. Ora puoi accedere.",
    ],
    "Could not activate account.": [
      "Konto konnte nicht aktiviert werden.",
      "Account kon niet worden geactiveerd.",
      "Impossible d’activer le compte.",
      "Nie można aktywować konta.",
      "Impossibile attivare l’account.",
    ],
    "Could not load documents.": [
      "Dokumente konnten nicht geladen werden.",
      "Documenten konden niet worden geladen.",
      "Impossible de charger les documents.",
      "Nie można załadować dokumentów.",
      "Impossibile caricare i documenti.",
    ],
    "Enter a document title (max 120 characters).": [
      "Geben Sie einen Dokumenttitel ein (max. 120 Zeichen).",
      "Voer een documenttitel in (maximaal 120 tekens).",
      "Saisissez un titre de document (120 caractères maximum).",
      "Wpisz tytuł dokumentu (maks. 120 znaków).",
      "Inserisci il titolo del documento (massimo 120 caratteri).",
    ],
    "Only PDF, JPEG and PNG files are accepted.": [
      "Nur PDF-, JPEG- und PNG-Dateien werden akzeptiert.",
      "Alleen PDF-, JPEG- en PNG-bestanden worden geaccepteerd.",
      "Seuls les fichiers PDF, JPEG et PNG sont acceptés.",
      "Akceptowane są wyłącznie pliki PDF, JPEG i PNG.",
      "Sono accettati solo file PDF, JPEG e PNG.",
    ],
    "File is empty or exceeds the 5 MB limit.": [
      "Die Datei ist leer oder überschreitet das Limit von 5 MB.",
      "Het bestand is leeg of overschrijdt de limiet van 5 MB.",
      "Le fichier est vide ou dépasse la limite de 5 Mo.",
      "Plik jest pusty lub przekracza limit 5 MB.",
      "Il file è vuoto o supera il limite di 5 MB.",
    ],
    "The file content does not match its declared type.": [
      "Der Dateiinhalt stimmt nicht mit dem angegebenen Dateityp überein.",
      "De bestandsinhoud komt niet overeen met het opgegeven type.",
      "Le contenu du fichier ne correspond pas au type déclaré.",
      "Zawartość pliku nie odpowiada zadeklarowanemu typowi.",
      "Il contenuto del file non corrisponde al tipo dichiarato.",
    ],
    "Document uploaded privately.": [
      "Dokument privat hochgeladen.",
      "Document privé geüpload.",
      "Document téléversé en privé.",
      "Dokument przesłano prywatnie.",
      "Documento caricato in modo privato.",
    ],
    "Document record added.": [
      "Dokumenteintrag hinzugefügt.",
      "Documentregistratie toegevoegd.",
      "Enregistrement du document ajouté.",
      "Dodano wpis dokumentu.",
      "Registrazione del documento aggiunta.",
    ],
    "Document marked as reviewed.": [
      "Dokument als geprüft markiert.",
      "Document gemarkeerd als beoordeeld.",
      "Document marqué comme examiné.",
      "Dokument oznaczono jako sprawdzony.",
      "Documento contrassegnato come esaminato.",
    ],
    "Document deleted.": [
      "Dokument gelöscht.",
      "Document verwijderd.",
      "Document supprimé.",
      "Dokument usunięto.",
      "Documento eliminato.",
    ],
    "Could not save the document.": [
      "Dokument konnte nicht gespeichert werden.",
      "Document kon niet worden opgeslagen.",
      "Impossible d’enregistrer le document.",
      "Nie można zapisać dokumentu.",
      "Impossibile salvare il documento.",
    ],
    "Could not add the document.": [
      "Dokument konnte nicht hinzugefügt werden.",
      "Document kon niet worden toegevoegd.",
      "Impossible d’ajouter le document.",
      "Nie można dodać dokumentu.",
      "Impossibile aggiungere il documento.",
    ],
    "Could not delete document.": [
      "Dokument konnte nicht gelöscht werden.",
      "Document kon niet worden verwijderd.",
      "Impossible de supprimer le document.",
      "Nie można usunąć dokumentu.",
      "Impossibile eliminare il documento.",
    ],
    "Please select a valid asset.": [
      "Wählen Sie einen gültigen Vermögenswert aus.",
      "Selecteer een geldig bezit.",
      "Veuillez sélectionner un actif valide.",
      "Wybierz prawidłowe aktywo.",
      "Seleziona un bene valido.",
    ],
    "Please provide a request description between 10 and 1000 characters.": [
      "Geben Sie eine Antragsbeschreibung mit 10 bis 1000 Zeichen ein.",
      "Geef een verzoekbeschrijving van 10 tot 1000 tekens op.",
      "Veuillez fournir une description de demande de 10 à 1000 caractères.",
      "Podaj opis wniosku o długości od 10 do 1000 znaków.",
      "Fornisci una descrizione della richiesta da 10 a 1000 caratteri.",
    ],
    "You are not assigned to this asset.": [
      "Dieser Vermögenswert ist Ihnen nicht zugewiesen.",
      "Dit bezit is niet aan u toegewezen.",
      "Cet actif ne vous est pas attribué.",
      "To aktywo nie jest Ci przypisane.",
      "Questo bene non è assegnato a te.",
    ],
    "Your assigned share has already been transferred.": [
      "Ihr zugewiesener Anteil wurde bereits übertragen.",
      "Uw toegewezen aandeel is al overgedragen.",
      "Votre part attribuée a déjà été transférée.",
      "Twój przypisany udział został już przekazany.",
      "La quota assegnata è già stata trasferita.",
    ],
    "You already have an active request for this asset.": [
      "Sie haben bereits eine aktive Anfrage für diesen Vermögenswert.",
      "U heeft al een actief verzoek voor dit bezit.",
      "Vous avez déjà une demande active pour cet actif.",
      "Masz już aktywny wniosek dotyczący tego aktywa.",
      "Hai già una richiesta attiva per questo bene.",
    ],
    "Request submitted successfully.": [
      "Anfrage erfolgreich eingereicht.",
      "Verzoek succesvol ingediend.",
      "Demande soumise avec succès.",
      "Wniosek wysłano pomyślnie.",
      "Richiesta inviata correttamente.",
    ],
    "Could not submit request.": [
      "Anfrage konnte nicht eingereicht werden.",
      "Verzoek kon niet worden ingediend.",
      "Impossible de soumettre la demande.",
      "Nie można wysłać wniosku.",
      "Impossibile inviare la richiesta.",
    ],
    "You cannot approve your own request.": [
      "Sie können Ihre eigene Anfrage nicht genehmigen.",
      "U kunt uw eigen verzoek niet goedkeuren.",
      "Vous ne pouvez pas approuver votre propre demande.",
      "Nie możesz zatwierdzić własnego wniosku.",
      "Non puoi approvare la tua richiesta.",
    ],
    "Only another named beneficiary may approve this request.": [
      "Nur ein anderer benannter Begünstigter darf diese Anfrage genehmigen.",
      "Alleen een andere genoemde begunstigde mag dit verzoek goedkeuren.",
      "Seul un autre bénéficiaire désigné peut approuver cette demande.",
      "Tylko inny wskazany beneficjent może zatwierdzić ten wniosek.",
      "Solo un altro beneficiario indicato può approvare questa richiesta.",
    ],
    "No approval is required from your account for this request.": [
      "Für diese Anfrage ist keine Genehmigung Ihres Kontos erforderlich.",
      "Voor dit verzoek is geen goedkeuring van uw account vereist.",
      "Aucune approbation de votre compte n’est requise pour cette demande.",
      "Ten wniosek nie wymaga zatwierdzenia z Twojego konta.",
      "Questa richiesta non richiede l’approvazione del tuo account.",
    ],
    "You have already decided this approval.": [
      "Sie haben über diese Genehmigung bereits entschieden.",
      "U heeft al een beslissing genomen over deze goedkeuring.",
      "Vous avez déjà pris une décision concernant cette approbation.",
      "Podjęto już decyzję w sprawie tej zgody.",
      "Hai già deciso su questa approvazione.",
    ],
    "Your independent consent was {{decision}}.": [
      "Ihre unabhängige Zustimmung lautete: {{decision}}.",
      "Uw onafhankelijke toestemming was: {{decision}}.",
      "Votre consentement indépendant était : {{decision}}.",
      "Twoja niezależna zgoda: {{decision}}.",
      "Il tuo consenso indipendente è stato: {{decision}}.",
    ],
    "Only pending requests can enter review.": [
      "Nur ausstehende Anfragen können in die Prüfung aufgenommen werden.",
      "Alleen openstaande verzoeken kunnen ter beoordeling worden ingediend.",
      "Seules les demandes en attente peuvent passer en examen.",
      "Tylko oczekujące wnioski mogą przejść do weryfikacji.",
      "Solo le richieste in sospeso possono passare alla revisione.",
    ],
    "Start the review before approving.": [
      "Beginnen Sie die Prüfung vor der Genehmigung.",
      "Start de beoordeling voordat u goedkeurt.",
      "Commencez l’examen avant d’approuver.",
      "Rozpocznij weryfikację przed zatwierdzeniem.",
      "Inizia la revisione prima di approvare.",
    ],
    "Required independent beneficiary approvals are still pending or rejected.":
      [
        "Erforderliche unabhängige Zustimmungen der Begünstigten stehen noch aus oder wurden abgelehnt.",
        "Vereiste onafhankelijke goedkeuringen van begunstigden zijn nog in behandeling of afgewezen.",
        "Les approbations indépendantes requises des bénéficiaires sont encore en attente ou ont été refusées.",
        "Wymagane niezależne zgody beneficjentów nadal oczekują lub zostały odrzucone.",
        "Le approvazioni indipendenti richieste dei beneficiari sono ancora in sospeso o sono state rifiutate.",
      ],
    "Required supporting documents must be uploaded and verified first.": [
      "Erforderliche Nachweise müssen zuerst hochgeladen und geprüft werden.",
      "Vereiste bewijsstukken moeten eerst worden geüpload en geverifieerd.",
      "Les pièces justificatives requises doivent d’abord être téléversées et vérifiées.",
      "Najpierw należy przesłać i zweryfikować wymagane dokumenty.",
      "I documenti di supporto richiesti devono prima essere caricati e verificati.",
    ],
    "Request moved to {{status}}.": [
      "Anfrage auf {{status}} gesetzt.",
      "Verzoek gewijzigd naar {{status}}.",
      "Demande passée à l’état {{status}}.",
      "Wniosek przeniesiono do stanu: {{status}}.",
      "Richiesta spostata a {{status}}.",
    ],
    "Only owner-approved requests can be verified.": [
      "Nur vom Eigentümer genehmigte Anfragen können verifiziert werden.",
      "Alleen door de eigenaar goedgekeurde verzoeken kunnen worden geverifieerd.",
      "Seules les demandes approuvées par le propriétaire peuvent être vérifiées.",
      "Można weryfikować tylko wnioski zatwierdzone przez właściciela.",
      "Solo le richieste approvate dal proprietario possono essere verificate.",
    ],
    "Lawyer verification is not required for this asset.": [
      "Für diesen Vermögenswert ist keine anwaltliche Prüfung erforderlich.",
      "Juridische verificatie door een advocaat is voor dit bezit niet vereist.",
      "La vérification par un avocat n’est pas requise pour cet actif.",
      "Weryfikacja prawnika nie jest wymagana dla tego aktywa.",
      "La verifica dell’avvocato non è richiesta per questo bene.",
    ],
    "This request has already been verified.": [
      "Diese Anfrage wurde bereits verifiziert.",
      "Dit verzoek is al geverifieerd.",
      "Cette demande a déjà été vérifiée.",
      "Ten wniosek został już zweryfikowany.",
      "Questa richiesta è già stata verificata.",
    ],
    "Request verified successfully.": [
      "Anfrage erfolgreich verifiziert.",
      "Verzoek succesvol geverifieerd.",
      "Demande vérifiée avec succès.",
      "Wniosek zweryfikowano pomyślnie.",
      "Richiesta verificata correttamente.",
    ],
    "Independent beneficiary approval is still required.": [
      "Die unabhängige Zustimmung des Begünstigten ist weiterhin erforderlich.",
      "Onafhankelijke goedkeuring van de begunstigde is nog steeds vereist.",
      "L’approbation indépendante du bénéficiaire est toujours requise.",
      "Nadal wymagana jest niezależna zgoda beneficjenta.",
      "È ancora richiesta l’approvazione indipendente del beneficiario.",
    ],
    "Lawyer verification is still required.": [
      "Die anwaltliche Prüfung ist weiterhin erforderlich.",
      "Verificatie door een advocaat is nog steeds vereist.",
      "La vérification par un avocat est toujours requise.",
      "Nadal wymagana jest weryfikacja prawnika.",
      "È ancora richiesta la verifica dell’avvocato.",
    ],
    "Required documents have not been verified.": [
      "Erforderliche Dokumente wurden noch nicht verifiziert.",
      "Vereiste documenten zijn nog niet geverifieerd.",
      "Les documents requis n’ont pas été vérifiés.",
      "Wymagane dokumenty nie zostały zweryfikowane.",
      "I documenti richiesti non sono stati verificati.",
    ],
    "Ownership transferred and certificate issued.": [
      "Eigentum übertragen und Zertifikat ausgestellt.",
      "Eigendom overgedragen en certificaat uitgegeven.",
      "Propriété transférée et certificat délivré.",
      "Własność przeniesiona i certyfikat wystawiony.",
      "Proprietà trasferita e certificato emesso.",
    ],
    "Could not complete ownership transfer.": [
      "Eigentumsübertragung konnte nicht abgeschlossen werden.",
      "Eigendomsoverdracht kon niet worden voltooid.",
      "Impossible de terminer le transfert de propriété.",
      "Nie można było zakończyć przeniesienia własności.",
      "Impossibile completare il trasferimento di proprietà.",
    ],
  });

  // متن منوی هر نقش و عبارت‌های متغیر با استفاده از الگوهای ترجمه، به زبان انتخاب‌شده درمی‌آیند.
  // Adds more phrases to legacyThreePhrases (fa, ar, es).
  Object.assign(legacyThreePhrases, {
    "Owner workspace": [
      "فضای کاری مالک",
      "مساحة عمل المالك",
      "Espacio del propietario",
    ],
    "Beneficiary workspace": [
      "فضای کاری وارث",
      "مساحة عمل المستفيد",
      "Espacio del beneficiario",
    ],
    "Legal review workspace": [
      "فضای کاری بررسی حقوقی",
      "مساحة المراجعة القانونية",
      "Espacio de revisión legal",
    ],
    "System administration": [
      "مدیریت سیستم",
      "إدارة النظام",
      "Administración del sistema",
    ],
    WORKSPACE: ["فضای کاری", "مساحة العمل", "ESPACIO DE TRABAJO"],
    "Your consent: {{decision}}": [
      "تصمیم شما: {{decision}}",
      "موافقتك: {{decision}}",
      "Tu consentimiento: {{decision}}",
    ],
    "Owner note: {{note}}": [
      "یادداشت مالک: {{note}}",
      "ملاحظة المالك: {{note}}",
      "Nota del propietario: {{note}}",
    ],
    'Delete "{{title}}"?': [
      "«{{title}}» حذف شود؟",
      'هل تريد حذف "{{title}}"؟',
      '¿Eliminar "{{title}}"?',
    ],
    "Certificate {{number}} · Issued {{date}}": [
      "گواهی {{number}} · صادرشده در {{date}}",
      "الشهادة {{number}} · صدرت في {{date}}",
      "Certificado {{number}} · Emitido el {{date}}",
    ],
    "{{count}} recorded event": [
      "{{count}} رویداد ثبت‌شده",
      "{{count}} حدث مسجل",
      "{{count}} evento registrado",
    ],
    "{{count}} recorded events": [
      "{{count}} رویداد ثبت‌شده",
      "{{count}} أحداث مسجلة",
      "{{count}} eventos registrados",
    ],
    "{{count}} document record": [
      "{{count}} سند ثبت‌شده",
      "{{count}} سجل مستند",
      "{{count}} registro de documento",
    ],
    "{{count}} document records": [
      "{{count}} سند ثبت‌شده",
      "{{count}} سجلات مستندات",
      "{{count}} registros de documentos",
    ],
    "Certificate unavailable.": [
      "گواهی در دسترس نیست.",
      "الشهادة غير متاحة.",
      "Certificado no disponible.",
    ],
    "Request failed.": [
      "درخواست ناموفق بود.",
      "فشل الطلب.",
      "La solicitud ha fallado.",
    ],
    "Your session has expired.": [
      "نشست شما منقضی شده است.",
      "انتهت صلاحية جلستك.",
      "Tu sesión ha caducado.",
    ],
    "Date unavailable": [
      "تاریخ در دسترس نیست",
      "التاريخ غير متاح",
      "Fecha no disponible",
    ],
    "No description provided.": [
      "توضیحی ارائه نشده است.",
      "لم يتم تقديم وصف.",
      "No se proporcionó ninguna descripción.",
    ],
    "No file attached": [
      "فایلی پیوست نشده است",
      "لم يتم إرفاق ملف",
      "No se adjuntó ningún archivo",
    ],
    "Added {{date}} · {{file}}": [
      "افزوده‌شده در {{date}} · {{file}}",
      "أُضيف في {{date}} · {{file}}",
      "Añadido el {{date}} · {{file}}",
    ],
    "Reviewed by {{reviewer}} on {{date}}": [
      "بررسی‌شده توسط {{reviewer}} در {{date}}",
      "تمت مراجعته بواسطة {{reviewer}} في {{date}}",
      "Revisado por {{reviewer}} el {{date}}",
    ],
    "Awaiting review": [
      "در انتظار بررسی",
      "بانتظار المراجعة",
      "Pendiente de revisión",
    ],
  });
  // Adds more phrases to localizedPhrases (de, nl, fr, pl, it).
  Object.assign(localizedPhrases, {
    "Owner workspace": [
      "Arbeitsbereich des Eigentümers",
      "Werkruimte van de eigenaar",
      "Espace du propriétaire",
      "Obszar właściciela",
      "Spazio del proprietario",
    ],
    "Beneficiary workspace": [
      "Arbeitsbereich des Begünstigten",
      "Werkruimte van de begunstigde",
      "Espace du bénéficiaire",
      "Obszar beneficjenta",
      "Spazio del beneficiario",
    ],
    "Legal review workspace": [
      "Arbeitsbereich für rechtliche Prüfung",
      "Werkruimte voor juridische beoordeling",
      "Espace de vérification juridique",
      "Obszar weryfikacji prawnej",
      "Spazio di revisione legale",
    ],
    "System administration": [
      "Systemverwaltung",
      "Systeembeheer",
      "Administration du système",
      "Administracja systemem",
      "Amministrazione del sistema",
    ],
    WORKSPACE: [
      "ARBEITSBEREICH",
      "WERKRUIMTE",
      "ESPACE DE TRAVAIL",
      "OBSZAR ROBOCZY",
      "AREA DI LAVORO",
    ],
    "Your consent: {{decision}}": [
      "Ihre Zustimmung: {{decision}}",
      "Uw toestemming: {{decision}}",
      "Votre consentement : {{decision}}",
      "Twoja zgoda: {{decision}}",
      "Il tuo consenso: {{decision}}",
    ],
    "Owner note: {{note}}": [
      "Notiz des Eigentümers: {{note}}",
      "Notitie van de eigenaar: {{note}}",
      "Note du propriétaire : {{note}}",
      "Notatka właściciela: {{note}}",
      "Nota del proprietario: {{note}}",
    ],
    'Delete "{{title}}"?': [
      "„{{title}}“ löschen?",
      "„{{title}}” verwijderen?",
      "Supprimer « {{title}} » ?",
      "Usunąć „{{title}}”?",
      'Eliminare "{{title}}"?',
    ],
    "Certificate {{number}} · Issued {{date}}": [
      "Zertifikat {{number}} · Ausgestellt am {{date}}",
      "Certificaat {{number}} · Uitgegeven op {{date}}",
      "Certificat {{number}} · Délivré le {{date}}",
      "Certyfikat {{number}} · Wydano {{date}}",
      "Certificato {{number}} · Emesso il {{date}}",
    ],
    "{{count}} recorded event": [
      "{{count}} erfasstes Ereignis",
      "{{count}} geregistreerde gebeurtenis",
      "{{count}} événement enregistré",
      "{{count}} zarejestrowane zdarzenie",
      "{{count}} evento registrato",
    ],
    "{{count}} recorded events": [
      "{{count}} erfasste Ereignisse",
      "{{count}} geregistreerde gebeurtenissen",
      "{{count}} événements enregistrés",
      "{{count}} zarejestrowanych zdarzeń",
      "{{count}} eventi registrati",
    ],
    "{{count}} document record": [
      "{{count}} Dokumenteintrag",
      "{{count}} documentregistratie",
      "{{count}} enregistrement de document",
      "{{count}} wpis dokumentu",
      "{{count}} registrazione documento",
    ],
    "{{count}} document records": [
      "{{count}} Dokumenteinträge",
      "{{count}} documentregistraties",
      "{{count}} enregistrements de documents",
      "{{count}} wpisów dokumentów",
      "{{count}} registrazioni documenti",
    ],
    "Certificate unavailable.": [
      "Zertifikat nicht verfügbar.",
      "Certificaat niet beschikbaar.",
      "Certificat indisponible.",
      "Certyfikat niedostępny.",
      "Certificato non disponibile.",
    ],
    "Request failed.": [
      "Anfrage fehlgeschlagen.",
      "Verzoek mislukt.",
      "La demande a échoué.",
      "Żądanie nie powiodło się.",
      "Richiesta non riuscita.",
    ],
    "Your session has expired.": [
      "Ihre Sitzung ist abgelaufen.",
      "Uw sessie is verlopen.",
      "Votre session a expiré.",
      "Twoja sesja wygasła.",
      "La sessione è scaduta.",
    ],
    "Date unavailable": [
      "Datum nicht verfügbar",
      "Datum niet beschikbaar",
      "Date indisponible",
      "Data niedostępna",
      "Data non disponibile",
    ],
    "No description provided.": [
      "Keine Beschreibung angegeben.",
      "Geen beschrijving opgegeven.",
      "Aucune description fournie.",
      "Nie podano opisu.",
      "Nessuna descrizione fornita.",
    ],
    "No file attached": [
      "Keine Datei angehängt",
      "Geen bestand bijgevoegd",
      "Aucun fichier joint",
      "Nie załączono pliku",
      "Nessun file allegato",
    ],
    "Added {{date}} · {{file}}": [
      "Hinzugefügt am {{date}} · {{file}}",
      "Toegevoegd op {{date}} · {{file}}",
      "Ajouté le {{date}} · {{file}}",
      "Dodano {{date}} · {{file}}",
      "Aggiunto il {{date}} · {{file}}",
    ],
    "Reviewed by {{reviewer}} on {{date}}": [
      "Geprüft von {{reviewer}} am {{date}}",
      "Beoordeeld door {{reviewer}} op {{date}}",
      "Examiné par {{reviewer}} le {{date}}",
      "Sprawdzone przez {{reviewer}} dnia {{date}}",
      "Esaminato da {{reviewer}} il {{date}}",
    ],
  });

  // دکمه‌های عملیات و پیام‌های مربوط به بررسی درخواست هم ترجمه می‌شوند.
  // Adds more phrases to legacyThreePhrases (fa, ar, es).
  Object.assign(legacyThreePhrases, {
    Approve: ["تأیید", "موافقة", "Aprobar"],
    "Approve consent": [
      "تأیید رضایت",
      "الموافقة على الإقرار",
      "Aprobar consentimiento",
    ],
    "Approve execution": [
      "تأیید اجرا",
      "الموافقة على التنفيذ",
      "Aprobar ejecución",
    ],
    Execute: ["اجرا", "تنفيذ", "Ejecutar"],
    Reject: ["رد", "رفض", "Rechazar"],
    "Reject consent": ["رد رضایت", "رفض الإقرار", "Rechazar consentimiento"],
    "Start Review": ["آغاز بررسی", "بدء المراجعة", "Iniciar revisión"],
    Verify: ["تأیید و بررسی", "تحقق", "Verificar"],
    "Enter an optional review note:": [
      "یادداشت بررسی (اختیاری) را وارد کنید:",
      "أدخل ملاحظة مراجعة اختيارية:",
      "Introduce una nota de revisión opcional:",
    ],
    "Enter an optional verification note:": [
      "یادداشت بررسی وکیل (اختیاری) را وارد کنید:",
      "أدخل ملاحظة تحقق اختيارية:",
      "Introduce una nota de verificación opcional:",
    ],
    "Optional administrator execution note:": [
      "یادداشت اختیاری مدیر سامانه درباره اجرا:",
      "ملاحظة اختيارية للمسؤول حول التنفيذ:",
      "Nota opcional del administrador sobre la ejecución:",
    ],
    "Optional consent note:": [
      "یادداشت رضایت (اختیاری):",
      "ملاحظة موافقة اختيارية:",
      "Nota de consentimiento opcional:",
    ],
    "Please explain why you reject this request:": [
      "لطفاً دلیل رد این درخواست را توضیح دهید:",
      "يرجى توضيح سبب رفضك لهذا الطلب:",
      "Explica por qué rechazas esta solicitud:",
    ],
    System: ["سیستم", "النظام", "Sistema"],
    "N/A": ["ناموجود", "غير متاح", "N/D"],
    ACTIVITY: ["فعالیت", "نشاط", "ACTIVIDAD"],
    DELETE: ["حذف", "حذف", "ELIMINAR"],
  });
  // Adds more phrases to localizedPhrases (de, nl, fr, pl, it).
  Object.assign(localizedPhrases, {
    Approve: ["Genehmigen", "Goedkeuren", "Approuver", "Zatwierdź", "Approva"],
    "Approve consent": [
      "Zustimmung genehmigen",
      "Toestemming goedkeuren",
      "Approuver le consentement",
      "Zatwierdź zgodę",
      "Approva il consenso",
    ],
    "Approve execution": [
      "Ausführung genehmigen",
      "Uitvoering goedkeuren",
      "Approuver l’exécution",
      "Zatwierdź wykonanie",
      "Approva l’esecuzione",
    ],
    Execute: ["Ausführen", "Uitvoeren", "Exécuter", "Wykonaj", "Esegui"],
    Reject: ["Ablehnen", "Afwijzen", "Rejeter", "Odrzuć", "Rifiuta"],
    "Reject consent": [
      "Zustimmung ablehnen",
      "Toestemming afwijzen",
      "Refuser le consentement",
      "Odrzuć zgodę",
      "Rifiuta il consenso",
    ],
    "Start Review": [
      "Prüfung starten",
      "Beoordeling starten",
      "Commencer l’examen",
      "Rozpocznij weryfikację",
      "Avvia revisione",
    ],
    Verify: [
      "Verifizieren",
      "Verifiëren",
      "Vérifier",
      "Zweryfikuj",
      "Verifica",
    ],
    "Enter an optional review note:": [
      "Optionale Prüfnotiz eingeben:",
      "Voer een optionele beoordelingsnotitie in:",
      "Saisissez une note de vérification facultative :",
      "Wpisz opcjonalną notatkę z weryfikacji:",
      "Inserisci una nota di revisione facoltativa:",
    ],
    "Enter an optional verification note:": [
      "Optionale Verifizierungsnotiz eingeben:",
      "Voer een optionele verificatienotitie in:",
      "Saisissez une note de vérification facultative :",
      "Wpisz opcjonalną notatkę weryfikacyjną:",
      "Inserisci una nota di verifica facoltativa:",
    ],
    "Optional administrator execution note:": [
      "Optionale Ausführungsnotiz des Administrators:",
      "Optionele uitvoeringsnotitie van de beheerder:",
      "Note facultative de l’administrateur sur l’exécution :",
      "Opcjonalna notatka administratora dotycząca wykonania:",
      "Nota facoltativa dell’amministratore sull’esecuzione:",
    ],
    "Optional consent note:": [
      "Optionale Zustimmungsnotiz:",
      "Optionele toestemmingsnotitie:",
      "Note de consentement facultative :",
      "Opcjonalna notatka dotycząca zgody:",
      "Nota facoltativa sul consenso:",
    ],
    "Please explain why you reject this request:": [
      "Bitte erläutern Sie, warum Sie diese Anfrage ablehnen:",
      "Leg uit waarom u dit verzoek afwijst:",
      "Veuillez expliquer pourquoi vous rejetez cette demande :",
      "Wyjaśnij, dlaczego odrzucasz ten wniosek:",
      "Spiega perché rifiuti questa richiesta:",
    ],
    System: ["System", "Systeem", "Système", "System", "Sistema"],
    "N/A": [
      "Nicht verfügbar",
      "Niet beschikbaar",
      "Indisponible",
      "Nie dotyczy",
      "Non disponibile",
    ],
    ACTIVITY: ["AKTIVITÄT", "ACTIVITEIT", "ACTIVITÉ", "AKTYWNOŚĆ", "ATTIVITÀ"],
    DELETE: ["LÖSCHEN", "VERWIJDEREN", "SUPPRIMER", "USUŃ", "ELIMINA"],
  });

  // پیام‌های باقی‌مانده اعتبارسنجی و موفقیت API را هم برای روندهای کاری کاربر ترجمه می‌کنیم.
  // Adds more phrases to legacyThreePhrases (fa, ar, es).
  Object.assign(legacyThreePhrases, {
    "A valid asset type is required.": [
      "نوع دارایی معتبر الزامی است.",
      "نوع الأصل الصالح مطلوب.",
      "Se requiere un tipo de activo válido.",
    ],
    "A valid invitation token and password of at least 12 characters are required.":
      [
        "توکن دعوت‌نامه معتبر و رمز عبور حداقل ۱۲ نویسه‌ای لازم است.",
        "يلزم رمز دعوة صالح وكلمة مرور لا تقل عن ١٢ حرفًا.",
        "Se requiere un token de invitación válido y una contraseña de al menos 12 caracteres.",
      ],
    "Account not found.": [
      "حساب پیدا نشد.",
      "لم يتم العثور على الحساب.",
      "No se encontró la cuenta.",
    ],
    "Administrator approval has already been recorded.": [
      "تأیید مدیر سامانه قبلاً ثبت شده است.",
      "تم تسجيل موافقة المسؤول بالفعل.",
      "La aprobación del administrador ya se ha registrado.",
    ],
    "Administrator approval is not required for this asset.": [
      "برای این دارایی تأیید مدیر سامانه لازم نیست.",
      "موافقة المسؤول غير مطلوبة لهذا الأصل.",
      "Este activo no requiere aprobación del administrador.",
    ],
    "Administrator execution approval recorded.": [
      "تأیید اجرای مدیر سامانه ثبت شد.",
      "تم تسجيل موافقة المسؤول على التنفيذ.",
      "Se registró la aprobación de ejecución del administrador.",
    ],
    "An account with this email already exists.": [
      "از قبل حسابی با این ایمیل وجود دارد.",
      "يوجد حساب بالفعل بهذا البريد الإلكتروني.",
      "Ya existe una cuenta con este correo electrónico.",
    ],
    "Approved request not found.": [
      "درخواست تأییدشده پیدا نشد.",
      "لم يتم العثور على الطلب الموافق عليه.",
      "No se encontró la solicitud aprobada.",
    ],
    "Asset created successfully.": [
      "دارایی با موفقیت ایجاد شد.",
      "تم إنشاء الأصل بنجاح.",
      "El activo se creó correctamente.",
    ],
    "Asset name is required and must be under 100 characters.": [
      "نام دارایی الزامی است و باید کمتر از ۱۰۰ نویسه باشد.",
      "اسم الأصل مطلوب ويجب ألا يتجاوز ١٠٠ حرف.",
      "El nombre del activo es obligatorio y debe tener menos de 100 caracteres.",
    ],
    "Beneficiary assigned successfully.": [
      "وارث با موفقیت تخصیص یافت.",
      "تم تعيين المستفيد بنجاح.",
      "El beneficiario se asignó correctamente.",
    ],
    "Beneficiary is no longer assigned to this asset.": [
      "این وارث دیگر به این دارایی تخصیص نیافته است.",
      "لم يعد هذا المستفيد معينًا لهذا الأصل.",
      "Este beneficiario ya no está asignado a este activo.",
    ],
    "Beneficiary not found in your beneficiary list.": [
      "وارث در فهرست وارثان شما پیدا نشد.",
      "لم يتم العثور على المستفيد في قائمتك.",
      "No se encontró al beneficiario en tu lista.",
    ],
    "Certificate not found.": [
      "گواهی پیدا نشد.",
      "لم يتم العثور على الشهادة.",
      "No se encontró el certificado.",
    ],
    "Choose an asset or attach this document to a request.": [
      "یک دارایی انتخاب کنید یا این سند را به یک درخواست پیوست کنید.",
      "اختر أصلًا أو أرفق هذا المستند بطلب.",
      "Elige un activo o adjunta este documento a una solicitud.",
    ],
    "Complete all password fields.": [
      "همه فیلدهای رمز عبور را تکمیل کنید.",
      "أكمل جميع حقول كلمة المرور.",
      "Completa todos los campos de contraseña.",
    ],
    "Cooling-off days must be an integer from 0 to 365.": [
      "تعداد روزهای دوره انتظار باید عدد صحیحی بین ۰ تا ۳۶۵ باشد.",
      "يجب أن يكون عدد أيام فترة الانتظار عددًا صحيحًا من ٠ إلى ٣٦٥.",
      "Los días del período de espera deben ser un número entero entre 0 y 365.",
    ],
    "Could not activate lawyer account.": [
      "فعال‌سازی حساب وکیل ممکن نبود.",
      "تعذر تفعيل حساب المحامي.",
      "No se pudo activar la cuenta del abogado.",
    ],
    "Could not approve execution.": [
      "تأیید اجرا ممکن نبود.",
      "تعذرت الموافقة على التنفيذ.",
      "No se pudo aprobar la ejecución.",
    ],
    "Could not assign beneficiary.": [
      "تخصیص وارث ممکن نبود.",
      "تعذر تعيين المستفيد.",
      "No se pudo asignar al beneficiario.",
    ],
    "Could not change your password.": [
      "تغییر رمز عبور شما ممکن نبود.",
      "تعذر تغيير كلمة المرور.",
      "No se pudo cambiar tu contraseña.",
    ],
    "Could not create asset.": [
      "ایجاد دارایی ممکن نبود.",
      "تعذر إنشاء الأصل.",
      "No se pudo crear el activo.",
    ],
    "Could not create lawyer invitation.": [
      "ایجاد دعوت‌نامه وکیل ممکن نبود.",
      "تعذر إنشاء دعوة المحامي.",
      "No se pudo crear la invitación para el abogado.",
    ],
    "Could not load administrator overview.": [
      "بارگذاری نمای کلی مدیر سامانه ممکن نبود.",
      "تعذر تحميل نظرة عامة للمسؤول.",
      "No se pudo cargar el resumen del administrador.",
    ],
    "Could not load asset beneficiaries.": [
      "بارگذاری وارثان دارایی ممکن نبود.",
      "تعذر تحميل المستفيدين المرتبطين بالأصل.",
      "No se pudieron cargar los beneficiarios del activo.",
    ],
    "Could not load assets.": [
      "بارگذاری دارایی‌ها ممکن نبود.",
      "تعذر تحميل الأصول.",
      "No se pudieron cargar los activos.",
    ],
    "Could not load requests.": [
      "بارگذاری درخواست‌ها ممکن نبود.",
      "تعذر تحميل الطلبات.",
      "No se pudieron cargar las solicitudes.",
    ],
    "Could not load the audit log.": [
      "بارگذاری گزارش رویدادها ممکن نبود.",
      "تعذر تحميل سجل التدقيق.",
      "No se pudo cargar el registro de auditoría.",
    ],
    "Could not load your profile.": [
      "بارگذاری پروفایل شما ممکن نبود.",
      "تعذر تحميل ملفك الشخصي.",
      "No se pudo cargar tu perfil.",
    ],
    "Could not log out.": [
      "خروج از حساب ممکن نبود.",
      "تعذر تسجيل الخروج.",
      "No se pudo cerrar la sesión.",
    ],
    "Could not save transfer rules.": [
      "ذخیره قوانین انتقال ممکن نبود.",
      "تعذر حفظ قواعد النقل.",
      "No se pudieron guardar las reglas de transferencia.",
    ],
    "Could not save your decision.": [
      "ذخیره تصمیم شما ممکن نبود.",
      "تعذر حفظ قرارك.",
      "No se pudo guardar tu decisión.",
    ],
    "Could not update request.": [
      "به‌روزرسانی درخواست ممکن نبود.",
      "تعذر تحديث الطلب.",
      "No se pudo actualizar la solicitud.",
    ],
    "Could not update your profile.": [
      "به‌روزرسانی پروفایل شما ممکن نبود.",
      "تعذر تحديث ملفك الشخصي.",
      "No se pudo actualizar tu perfil.",
    ],
    "Could not verify request.": [
      "بررسی درخواست ممکن نبود.",
      "تعذر التحقق من الطلب.",
      "No se pudo verificar la solicitud.",
    ],
    "Description must be under 500 characters.": [
      "توضیحات باید کمتر از ۵۰۰ نویسه باشد.",
      "يجب ألا يتجاوز الوصف ٥٠٠ حرف.",
      "La descripción debe tener menos de 500 caracteres.",
    ],
    "Document asset does not match the request.": [
      "دارایی سند با دارایی درخواست مطابقت ندارد.",
      "أصل المستند لا يطابق أصل الطلب.",
      "El activo del documento no coincide con el de la solicitud.",
    ],
    "Document not found.": [
      "سند پیدا نشد.",
      "لم يتم العثور على المستند.",
      "No se encontró el documento.",
    ],
    "Enter a name between 1 and 100 characters.": [
      "نامی بین ۱ تا ۱۰۰ نویسه وارد کنید.",
      "أدخل اسمًا يتراوح بين ١ و١٠٠ حرف.",
      "Introduce un nombre de entre 1 y 100 caracteres.",
    ],
    "Enter a title of up to 120 characters.": [
      "عنوانی با حداکثر ۱۲۰ نویسه وارد کنید.",
      "أدخل عنوانًا لا يتجاوز ١٢٠ حرفًا.",
      "Introduce un título de hasta 120 caracteres.",
    ],
    "Enter a valid HTTP or HTTPS document link.": [
      "پیوند معتبر HTTP یا HTTPS برای سند وارد کنید.",
      "أدخل رابط مستند صالحًا باستخدام HTTP أو HTTPS.",
      "Introduce un enlace de documento HTTP o HTTPS válido.",
    ],
    "Estimated value must be a valid non-negative number.": [
      "ارزش تخمینی باید عددی معتبر و غیرمنفی باشد.",
      "يجب أن تكون القيمة التقديرية رقمًا صالحًا غير سالب.",
      "El valor estimado debe ser un número válido no negativo.",
    ],
    "Incorrect email or password.": [
      "ایمیل یا رمز عبور اشتباه است.",
      "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
      "El correo electrónico o la contraseña son incorrectos.",
    ],
    "Invalid IDs.": [
      "شناسه‌ها نامعتبر هستند.",
      "المعرّفات غير صالحة.",
      "Los identificadores no son válidos.",
    ],
    "Invalid asset or beneficiary ID.": [
      "شناسه دارایی یا وارث نامعتبر است.",
      "معرّف الأصل أو المستفيد غير صالح.",
      "El ID del activo o del beneficiario no es válido.",
    ],
    "Invalid asset or lawyer ID.": [
      "شناسه دارایی یا وکیل نامعتبر است.",
      "معرّف الأصل أو المحامي غير صالح.",
      "El ID del activo o del abogado no es válido.",
    ],
    "Invalid document ID.": [
      "شناسه سند نامعتبر است.",
      "معرّف المستند غير صالح.",
      "El ID del documento no es válido.",
    ],
    "Invalid document or review note.": [
      "سند یا یادداشت بررسی نامعتبر است.",
      "المستند أو ملاحظة المراجعة غير صالحة.",
      "El documento o la nota de revisión no son válidos.",
    ],
    "Invalid request ID.": [
      "شناسه درخواست نامعتبر است.",
      "معرّف الطلب غير صالح.",
      "El ID de la solicitud no es válido.",
    ],
    "Invalid request or decision.": [
      "درخواست یا تصمیم نامعتبر است.",
      "الطلب أو القرار غير صالح.",
      "La solicitud o la decisión no son válidos.",
    ],
    "Invalid request or note.": [
      "درخواست یا یادداشت نامعتبر است.",
      "الطلب أو الملاحظة غير صالحين.",
      "La solicitud o la nota no son válidas.",
    ],
    "Invalid review action.": [
      "اقدام بررسی نامعتبر است.",
      "إجراء المراجعة غير صالح.",
      "La acción de revisión no es válida.",
    ],
    "Lawyer assignment not found.": [
      "تخصیص وکیل پیدا نشد.",
      "لم يتم العثور على تعيين المحامي.",
      "No se encontró la asignación del abogado.",
    ],
    "Only approved requests can be executed.": [
      "فقط درخواست‌های تأییدشده قابل اجرا هستند.",
      "يمكن تنفيذ الطلبات الموافق عليها فقط.",
      "Solo se pueden ejecutar las solicitudes aprobadas.",
    ],
    "Only the asset owner or assigned lawyer may review this document.": [
      "فقط مالک دارایی یا وکیل تخصیص‌یافته می‌تواند این سند را بررسی کند.",
      "يمكن لمالك الأصل أو المحامي المعين فقط مراجعة هذا المستند.",
      "Solo el propietario del activo o el abogado asignado puede revisar este documento.",
    ],
    "Open request not found.": [
      "درخواست باز پیدا نشد.",
      "لم يتم العثور على طلب مفتوح.",
      "No se encontró una solicitud abierta.",
    ],
    "Please complete all fields.": [
      "لطفاً همه فیلدها را تکمیل کنید.",
      "يرجى إكمال جميع الحقول.",
      "Completa todos los campos.",
    ],
    "Please enter a valid email address.": [
      "لطفاً نشانی ایمیل معتبری وارد کنید.",
      "يرجى إدخال عنوان بريد إلكتروني صالح.",
      "Introduce una dirección de correo electrónico válida.",
    ],
    "Please enter your email and password.": [
      "لطفاً ایمیل و رمز عبور خود را وارد کنید.",
      "يرجى إدخال بريدك الإلكتروني وكلمة المرور.",
      "Introduce tu correo electrónico y contraseña.",
    ],
    "Please provide a reason of at least five characters.": [
      "لطفاً دلیلی با حداقل پنج نویسه وارد کنید.",
      "يرجى تقديم سبب يتكون من خمسة أحرف على الأقل.",
      "Proporciona un motivo de al menos cinco caracteres.",
    ],
    "Request not found or not assigned to you.": [
      "درخواست پیدا نشد یا به شما تخصیص نیافته است.",
      "لم يتم العثور على الطلب أو أنه غير مخصص لك.",
      "No se encontró la solicitud o no está asignada a ti.",
    ],
    "Request not found.": [
      "درخواست پیدا نشد.",
      "لم يتم العثور على الطلب.",
      "No se encontró la solicitud.",
    ],
    "Review note is too long.": [
      "یادداشت بررسی بیش از حد طولانی است.",
      "ملاحظة المراجعة طويلة جدًا.",
      "La nota de revisión es demasiado larga.",
    ],
    "Share must be between 0 and 100, with at most two decimal places.": [
      "سهم باید بین ۰ تا ۱۰۰ و حداکثر با دو رقم اعشار باشد.",
      "يجب أن تكون الحصة بين ٠ و١٠٠ وبحد أقصى منزلتين عشريتين.",
      "La participación debe estar entre 0 y 100, con un máximo de dos decimales.",
    ],
    "Something went wrong during login.": [
      "هنگام ورود مشکلی رخ داد.",
      "حدث خطأ أثناء تسجيل الدخول.",
      "Se produjo un error durante el inicio de sesión.",
    ],
    "Something went wrong during registration.": [
      "هنگام ثبت‌نام مشکلی رخ داد.",
      "حدث خطأ أثناء التسجيل.",
      "Se produjo un error durante el registro.",
    ],
    "Stored file is missing.": [
      "فایل ذخیره‌شده وجود ندارد.",
      "الملف المخزن مفقود.",
      "Falta el archivo almacenado.",
    ],
    "The beneficiary's assigned share has already been transferred.": [
      "سهم تخصیص‌یافته وارث قبلاً منتقل شده است.",
      "تم نقل الحصة المخصصة للمستفيد بالفعل.",
      "La parte asignada al beneficiario ya se ha transferido.",
    ],
    "The current owner does not hold enough ownership to transfer this share.":
      [
        "مالک فعلی سهم مالکیت کافی برای انتقال این مقدار را ندارد.",
        "لا يملك المالك الحالي حصة ملكية كافية لنقل هذه الحصة.",
        "El propietario actual no tiene suficiente participación para transferir esta parte.",
      ],
    "The new passwords do not match.": [
      "رمزهای عبور جدید یکسان نیستند.",
      "كلمتا المرور الجديدتان غير متطابقتين.",
      "Las nuevas contraseñas no coinciden.",
    ],
    "This beneficiary is already assigned to the asset.": [
      "این وارث از قبل به این دارایی تخصیص یافته است.",
      "تم تعيين هذا المستفيد لهذا الأصل بالفعل.",
      "Este beneficiario ya está asignado al activo.",
    ],
    "This record has no uploaded file.": [
      "این سابقه فایلی بارگذاری‌شده ندارد.",
      "لا يحتوي هذا السجل على ملف تم تحميله.",
      "Este registro no tiene ningún archivo cargado.",
    ],
    "This request is closed.": [
      "این درخواست بسته شده است.",
      "هذا الطلب مغلق.",
      "Esta solicitud está cerrada.",
    ],
    "Too many sign-in attempts. Try again in 15 minutes.": [
      "تعداد تلاش‌های ورود بیش از حد است. ۱۵ دقیقه دیگر دوباره تلاش کنید.",
      "عدد محاولات تسجيل الدخول كبير جدًا. حاول مرة أخرى بعد ١٥ دقيقة.",
      "Demasiados intentos de inicio de sesión. Vuelve a intentarlo en 15 minutos.",
    ],
    "Total beneficiary shares cannot exceed 100%.": [
      "مجموع سهم وارثان نمی‌تواند از ۱۰۰٪ بیشتر شود.",
      "لا يمكن أن يتجاوز مجموع حصص المستفيدين ١٠٠٪.",
      "La suma de las participaciones de los beneficiarios no puede superar el 100 %.",
    ],
    "Transfer rules not found for an asset assigned to your account.": [
      "قوانین انتقال برای دارایی تخصیص‌یافته به حساب شما پیدا نشد.",
      "لم يتم العثور على قواعد نقل للأصل المخصص لحسابك.",
      "No se encontraron reglas de transferencia para un activo asignado a tu cuenta.",
    ],
    "Unsupported account role.": [
      "نقش حساب پشتیبانی نمی‌شود.",
      "دور الحساب غير مدعوم.",
      "El rol de la cuenta no es compatible.",
    ],
    "You are not logged in.": [
      "وارد حساب نشده‌اید.",
      "أنت غير مسجل الدخول.",
      "No has iniciado sesión.",
    ],
    "You cannot upload documents for this request.": [
      "شما نمی‌توانید برای این درخواست سند بارگذاری کنید.",
      "لا يمكنك تحميل مستندات لهذا الطلب.",
      "No puedes subir documentos para esta solicitud.",
    ],
    "You do not have permission to view assets.": [
      "شما مجوز مشاهده دارایی‌ها را ندارید.",
      "ليس لديك إذن لعرض الأصول.",
      "No tienes permiso para ver los activos.",
    ],
    "You do not have permission.": [
      "شما مجوز لازم را ندارید.",
      "ليس لديك الإذن المطلوب.",
      "No tienes permiso.",
    ],
    "You have logged out successfully.": [
      "با موفقیت از حساب خارج شدید.",
      "تم تسجيل خروجك بنجاح.",
      "Has cerrado sesión correctamente.",
    ],
    "Your account role is not supported.": [
      "نقش حساب شما پشتیبانی نمی‌شود.",
      "دور حسابك غير مدعوم.",
      "El rol de tu cuenta no es compatible.",
    ],
    "Your current password is incorrect.": [
      "رمز عبور فعلی شما اشتباه است.",
      "كلمة المرور الحالية غير صحيحة.",
      "Tu contraseña actual es incorrecta.",
    ],
    "Your new password must be different.": [
      "رمز عبور جدید باید با رمز قبلی متفاوت باشد.",
      "يجب أن تختلف كلمة المرور الجديدة عن السابقة.",
      "La nueva contraseña debe ser diferente.",
    ],
    "Your new password must contain at least 10 characters.": [
      "رمز عبور جدید باید حداقل ۱۰ نویسه داشته باشد.",
      "يجب أن تحتوي كلمة المرور الجديدة على ١٠ أحرف على الأقل.",
      "La nueva contraseña debe contener al menos 10 caracteres.",
    ],
    "Your password has been changed successfully.": [
      "رمز عبور شما با موفقیت تغییر کرد.",
      "تم تغيير كلمة المرور بنجاح.",
      "Tu contraseña se cambió correctamente.",
    ],
    "Your password must contain at least 10 characters.": [
      "رمز عبور باید حداقل ۱۰ نویسه داشته باشد.",
      "يجب أن تحتوي كلمة المرور على ١٠ أحرف على الأقل.",
      "La contraseña debe contener al menos 10 caracteres.",
    ],
    "Your profile has been updated.": [
      "پروفایل شما به‌روزرسانی شد.",
      "تم تحديث ملفك الشخصي.",
      "Tu perfil se ha actualizado.",
    ],
  });

  // Adds more phrases to localizedPhrases (de, nl, fr, pl, it).
  Object.assign(localizedPhrases, {
    "A valid asset type is required.": [
      "Ein gültiger Vermögenswerttyp ist erforderlich.",
      "Een geldig type bezit is vereist.",
      "Un type d’actif valide est requis.",
      "Wymagany jest prawidłowy typ aktywa.",
      "È richiesto un tipo di bene valido.",
    ],
    "A valid invitation token and password of at least 12 characters are required.":
      [
        "Ein gültiges Einladungstoken und ein Passwort mit mindestens 12 Zeichen sind erforderlich.",
        "Een geldige uitnodigingstoken en een wachtwoord van minimaal 12 tekens zijn vereist.",
        "Un jeton d’invitation valide et un mot de passe d’au moins 12 caractères sont requis.",
        "Wymagany jest prawidłowy token zaproszenia i hasło o długości co najmniej 12 znaków.",
        "Sono richiesti un token di invito valido e una password di almeno 12 caratteri.",
      ],
    "Account not found.": [
      "Konto nicht gefunden.",
      "Account niet gevonden.",
      "Compte introuvable.",
      "Nie znaleziono konta.",
      "Account non trovato.",
    ],
    "Administrator approval has already been recorded.": [
      "Die Genehmigung des Administrators wurde bereits erfasst.",
      "De goedkeuring van de beheerder is al vastgelegd.",
      "L’approbation de l’administrateur a déjà été enregistrée.",
      "Zgoda administratora została już zarejestrowana.",
      "L’approvazione dell’amministratore è già stata registrata.",
    ],
    "Administrator approval is not required for this asset.": [
      "Für diesen Vermögenswert ist keine Administratorgenehmigung erforderlich.",
      "Goedkeuring van de beheerder is niet vereist voor dit bezit.",
      "L’approbation de l’administrateur n’est pas requise pour cet actif.",
      "Zgoda administratora nie jest wymagana dla tego aktywa.",
      "Per questo bene non è richiesta l’approvazione dell’amministratore.",
    ],
    "Administrator execution approval recorded.": [
      "Ausführungsgenehmigung des Administrators erfasst.",
      "Uitvoeringsgoedkeuring van de beheerder vastgelegd.",
      "Approbation d’exécution de l’administrateur enregistrée.",
      "Zarejestrowano zgodę administratora na wykonanie.",
      "Approvazione dell’esecuzione da parte dell’amministratore registrata.",
    ],
    "An account with this email already exists.": [
      "Ein Konto mit dieser E-Mail-Adresse ist bereits vorhanden.",
      "Er bestaat al een account met dit e-mailadres.",
      "Un compte existe déjà avec cette adresse e-mail.",
      "Konto z tym adresem e-mail już istnieje.",
      "Esiste già un account con questa email.",
    ],
    "Approved request not found.": [
      "Genehmigte Anfrage nicht gefunden.",
      "Goedgekeurd verzoek niet gevonden.",
      "Demande approuvée introuvable.",
      "Nie znaleziono zatwierdzonego wniosku.",
      "Richiesta approvata non trovata.",
    ],
    "Asset created successfully.": [
      "Vermögenswert erfolgreich erstellt.",
      "Bezit succesvol aangemaakt.",
      "Actif créé avec succès.",
      "Aktywo utworzono pomyślnie.",
      "Bene creato correttamente.",
    ],
    "Asset name is required and must be under 100 characters.": [
      "Der Name des Vermögenswerts ist erforderlich und muss unter 100 Zeichen liegen.",
      "De naam van het bezit is verplicht en mag niet langer zijn dan 100 tekens.",
      "Le nom de l’actif est obligatoire et doit comporter moins de 100 caractères.",
      "Nazwa aktywa jest wymagana i musi mieć mniej niż 100 znaków.",
      "Il nome del bene è obbligatorio e deve contenere meno di 100 caratteri.",
    ],
    "Beneficiary assigned successfully.": [
      "Begünstigter erfolgreich zugewiesen.",
      "Begunstigde succesvol toegewezen.",
      "Bénéficiaire attribué avec succès.",
      "Beneficjenta przypisano pomyślnie.",
      "Beneficiario assegnato correttamente.",
    ],
    "Beneficiary is no longer assigned to this asset.": [
      "Der Begünstigte ist diesem Vermögenswert nicht mehr zugewiesen.",
      "De begunstigde is niet langer aan dit bezit toegewezen.",
      "Le bénéficiaire n’est plus attribué à cet actif.",
      "Beneficjent nie jest już przypisany do tego aktywa.",
      "Il beneficiario non è più assegnato a questo bene.",
    ],
    "Beneficiary not found in your beneficiary list.": [
      "Begünstigter nicht in Ihrer Begünstigtenliste gefunden.",
      "Begunstigde niet gevonden in uw lijst.",
      "Bénéficiaire introuvable dans votre liste.",
      "Nie znaleziono beneficjenta na Twojej liście.",
      "Beneficiario non trovato nell’elenco.",
    ],
    "Certificate not found.": [
      "Zertifikat nicht gefunden.",
      "Certificaat niet gevonden.",
      "Certificat introuvable.",
      "Nie znaleziono certyfikatu.",
      "Certificato non trovato.",
    ],
    "Choose an asset or attach this document to a request.": [
      "Wählen Sie einen Vermögenswert aus oder fügen Sie dieses Dokument einer Anfrage hinzu.",
      "Kies een bezit of koppel dit document aan een verzoek.",
      "Choisissez un actif ou joignez ce document à une demande.",
      "Wybierz aktywo lub dołącz ten dokument do wniosku.",
      "Scegli un bene o allega questo documento a una richiesta.",
    ],
    "Complete all password fields.": [
      "Füllen Sie alle Passwortfelder aus.",
      "Vul alle wachtwoordvelden in.",
      "Remplissez tous les champs de mot de passe.",
      "Wypełnij wszystkie pola hasła.",
      "Completa tutti i campi della password.",
    ],
    "Cooling-off days must be an integer from 0 to 365.": [
      "Die Anzahl der Karenztage muss eine ganze Zahl zwischen 0 und 365 sein.",
      "Het aantal bedenktijdagen moet een geheel getal van 0 tot 365 zijn.",
      "Le nombre de jours de réflexion doit être un entier compris entre 0 et 365.",
      "Liczba dni karencji musi być liczbą całkowitą od 0 do 365.",
      "I giorni di attesa devono essere un numero intero da 0 a 365.",
    ],
    "Could not activate lawyer account.": [
      "Das Anwaltskonto konnte nicht aktiviert werden.",
      "Het advocatenaccount kon niet worden geactiveerd.",
      "Impossible d’activer le compte avocat.",
      "Nie można aktywować konta prawnika.",
      "Impossibile attivare l’account dell’avvocato.",
    ],
    "Could not approve execution.": [
      "Die Ausführung konnte nicht genehmigt werden.",
      "De uitvoering kon niet worden goedgekeurd.",
      "Impossible d’approuver l’exécution.",
      "Nie można zatwierdzić wykonania.",
      "Impossibile approvare l’esecuzione.",
    ],
    "Could not assign beneficiary.": [
      "Der Begünstigte konnte nicht zugewiesen werden.",
      "De begunstigde kon niet worden toegewezen.",
      "Impossible d’attribuer le bénéficiaire.",
      "Nie można przypisać beneficjenta.",
      "Impossibile assegnare il beneficiario.",
    ],
    "Could not change your password.": [
      "Ihr Passwort konnte nicht geändert werden.",
      "Uw wachtwoord kon niet worden gewijzigd.",
      "Impossible de modifier votre mot de passe.",
      "Nie można zmienić hasła.",
      "Impossibile modificare la password.",
    ],
    "Could not create asset.": [
      "Der Vermögenswert konnte nicht erstellt werden.",
      "Het bezit kon niet worden aangemaakt.",
      "Impossible de créer l’actif.",
      "Nie można utworzyć aktywa.",
      "Impossibile creare il bene.",
    ],
    "Could not create lawyer invitation.": [
      "Die Anwaltseinladung konnte nicht erstellt werden.",
      "De advocatenuitnodiging kon niet worden aangemaakt.",
      "Impossible de créer l’invitation de l’avocat.",
      "Nie można utworzyć zaproszenia dla prawnika.",
      "Impossibile creare l’invito per l’avvocato.",
    ],
    "Could not load administrator overview.": [
      "Die Administratorübersicht konnte nicht geladen werden.",
      "Het beheerdersoverzicht kon niet worden geladen.",
      "Impossible de charger l’aperçu administrateur.",
      "Nie można załadować przeglądu administratora.",
      "Impossibile caricare la panoramica amministratore.",
    ],
    "Could not load asset beneficiaries.": [
      "Die Begünstigten des Vermögenswerts konnten nicht geladen werden.",
      "Begunstigden van het bezit konden niet worden geladen.",
      "Impossible de charger les bénéficiaires de l’actif.",
      "Nie można załadować beneficjentów aktywa.",
      "Impossibile caricare i beneficiari del bene.",
    ],
    "Could not load assets.": [
      "Vermögenswerte konnten nicht geladen werden.",
      "Bezit kon niet worden geladen.",
      "Impossible de charger les actifs.",
      "Nie można załadować aktywów.",
      "Impossibile caricare i beni.",
    ],
    "Could not load requests.": [
      "Anfragen konnten nicht geladen werden.",
      "Verzoeken konden niet worden geladen.",
      "Impossible de charger les demandes.",
      "Nie można załadować wniosków.",
      "Impossibile caricare le richieste.",
    ],
    "Could not load the audit log.": [
      "Das Prüfprotokoll konnte nicht geladen werden.",
      "Het auditlogboek kon niet worden geladen.",
      "Impossible de charger le journal d’audit.",
      "Nie można załadować dziennika audytu.",
      "Impossibile caricare il registro di controllo.",
    ],
    "Could not load your profile.": [
      "Ihr Profil konnte nicht geladen werden.",
      "Uw profiel kon niet worden geladen.",
      "Impossible de charger votre profil.",
      "Nie można załadować profilu.",
      "Impossibile caricare il profilo.",
    ],
    "Could not log out.": [
      "Abmeldung nicht möglich.",
      "Uitloggen is niet gelukt.",
      "Impossible de se déconnecter.",
      "Nie można się wylogować.",
      "Impossibile uscire.",
    ],
    "Could not save transfer rules.": [
      "Übertragungsregeln konnten nicht gespeichert werden.",
      "Overdrachtsregels konden niet worden opgeslagen.",
      "Impossible d’enregistrer les règles de transfert.",
      "Nie można zapisać zasad przekazania.",
      "Impossibile salvare le regole di trasferimento.",
    ],
    "Could not save your decision.": [
      "Ihre Entscheidung konnte nicht gespeichert werden.",
      "Uw beslissing kon niet worden opgeslagen.",
      "Impossible d’enregistrer votre décision.",
      "Nie można zapisać decyzji.",
      "Impossibile salvare la decisione.",
    ],
    "Could not update request.": [
      "Die Anfrage konnte nicht aktualisiert werden.",
      "Het verzoek kon niet worden bijgewerkt.",
      "Impossible de mettre à jour la demande.",
      "Nie można zaktualizować wniosku.",
      "Impossibile aggiornare la richiesta.",
    ],
    "Could not update your profile.": [
      "Ihr Profil konnte nicht aktualisiert werden.",
      "Uw profiel kon niet worden bijgewerkt.",
      "Impossible de mettre à jour votre profil.",
      "Nie można zaktualizować profilu.",
      "Impossibile aggiornare il profilo.",
    ],
    "Could not verify request.": [
      "Die Anfrage konnte nicht verifiziert werden.",
      "Het verzoek kon niet worden geverifieerd.",
      "Impossible de vérifier la demande.",
      "Nie można zweryfikować wniosku.",
      "Impossibile verificare la richiesta.",
    ],
    "Description must be under 500 characters.": [
      "Die Beschreibung muss weniger als 500 Zeichen umfassen.",
      "De beschrijving moet minder dan 500 tekens bevatten.",
      "La description doit comporter moins de 500 caractères.",
      "Opis musi mieć mniej niż 500 znaków.",
      "La descrizione deve contenere meno di 500 caratteri.",
    ],
    "Document asset does not match the request.": [
      "Der Vermögenswert des Dokuments stimmt nicht mit der Anfrage überein.",
      "Het bezit van het document komt niet overeen met het verzoek.",
      "L’actif du document ne correspond pas à la demande.",
      "Aktywo dokumentu nie odpowiada wnioskowi.",
      "Il bene del documento non corrisponde alla richiesta.",
    ],
    "Document not found.": [
      "Dokument nicht gefunden.",
      "Document niet gevonden.",
      "Document introuvable.",
      "Nie znaleziono dokumentu.",
      "Documento non trovato.",
    ],
    "Enter a name between 1 and 100 characters.": [
      "Geben Sie einen Namen mit 1 bis 100 Zeichen ein.",
      "Voer een naam van 1 tot 100 tekens in.",
      "Saisissez un nom de 1 à 100 caractères.",
      "Wpisz nazwę o długości od 1 do 100 znaków.",
      "Inserisci un nome da 1 a 100 caratteri.",
    ],
    "Enter a title of up to 120 characters.": [
      "Geben Sie einen Titel mit höchstens 120 Zeichen ein.",
      "Voer een titel van maximaal 120 tekens in.",
      "Saisissez un titre de 120 caractères maximum.",
      "Wpisz tytuł o długości do 120 znaków.",
      "Inserisci un titolo di massimo 120 caratteri.",
    ],
    "Enter a valid HTTP or HTTPS document link.": [
      "Geben Sie einen gültigen HTTP- oder HTTPS-Dokumentlink ein.",
      "Voer een geldige HTTP- of HTTPS-documentlink in.",
      "Saisissez un lien de document HTTP ou HTTPS valide.",
      "Wpisz prawidłowy link do dokumentu HTTP lub HTTPS.",
      "Inserisci un link HTTP o HTTPS valido al documento.",
    ],
    "Estimated value must be a valid non-negative number.": [
      "Der geschätzte Wert muss eine gültige nicht negative Zahl sein.",
      "De geschatte waarde moet een geldig niet-negatief getal zijn.",
      "La valeur estimée doit être un nombre valide non négatif.",
      "Szacowana wartość musi być prawidłową liczbą nieujemną.",
      "Il valore stimato deve essere un numero valido non negativo.",
    ],
    "Incorrect email or password.": [
      "E-Mail-Adresse oder Passwort ist falsch.",
      "E-mailadres of wachtwoord is onjuist.",
      "Adresse e-mail ou mot de passe incorrect.",
      "Nieprawidłowy adres e-mail lub hasło.",
      "Email o password non corretti.",
    ],
    "Invalid IDs.": [
      "Ungültige IDs.",
      "Ongeldige ID’s.",
      "Identifiants invalides.",
      "Nieprawidłowe identyfikatory.",
      "ID non validi.",
    ],
    "Invalid asset or beneficiary ID.": [
      "Ungültige Vermögenswert- oder Begünstigten-ID.",
      "Ongeldige ID van bezit of begunstigde.",
      "ID d’actif ou de bénéficiaire invalide.",
      "Nieprawidłowy identyfikator aktywa lub beneficjenta.",
      "ID del bene o del beneficiario non valido.",
    ],
    "Invalid asset or lawyer ID.": [
      "Ungültige Vermögenswert- oder Anwalts-ID.",
      "Ongeldige ID van bezit of advocaat.",
      "ID d’actif ou d’avocat invalide.",
      "Nieprawidłowy identyfikator aktywa lub prawnika.",
      "ID del bene o dell’avvocato non valido.",
    ],
    "Invalid document ID.": [
      "Ungültige Dokument-ID.",
      "Ongeldige document-ID.",
      "ID de document invalide.",
      "Nieprawidłowy identyfikator dokumentu.",
      "ID documento non valido.",
    ],
    "Invalid document or review note.": [
      "Ungültiges Dokument oder ungültige Prüfnotiz.",
      "Ongeldig document of beoordelingsnotitie.",
      "Document ou note de vérification invalide.",
      "Nieprawidłowy dokument lub notatka weryfikacyjna.",
      "Documento o nota di revisione non validi.",
    ],
    "Invalid request ID.": [
      "Ungültige Anfragen-ID.",
      "Ongeldige verzoek-ID.",
      "ID de demande invalide.",
      "Nieprawidłowy identyfikator wniosku.",
      "ID richiesta non valido.",
    ],
    "Invalid request or decision.": [
      "Ungültige Anfrage oder Entscheidung.",
      "Ongeldig verzoek of beslissing.",
      "Demande ou décision invalide.",
      "Nieprawidłowy wniosek lub decyzja.",
      "Richiesta o decisione non valida.",
    ],
    "Invalid request or note.": [
      "Ungültige Anfrage oder Notiz.",
      "Ongeldig verzoek of notitie.",
      "Demande ou note invalide.",
      "Nieprawidłowy wniosek lub notatka.",
      "Richiesta o nota non valida.",
    ],
    "Invalid review action.": [
      "Ungültige Prüfaktion.",
      "Ongeldige beoordelingsactie.",
      "Action de vérification invalide.",
      "Nieprawidłowe działanie weryfikacyjne.",
      "Azione di revisione non valida.",
    ],
    "Lawyer assignment not found.": [
      "Anwaltszuweisung nicht gefunden.",
      "Advocatentoewijzing niet gevonden.",
      "Attribution de l’avocat introuvable.",
      "Nie znaleziono przypisania prawnika.",
      "Assegnazione dell’avvocato non trovata.",
    ],
    "Only approved requests can be executed.": [
      "Nur genehmigte Anfragen können ausgeführt werden.",
      "Alleen goedgekeurde verzoeken kunnen worden uitgevoerd.",
      "Seules les demandes approuvées peuvent être exécutées.",
      "Można wykonać tylko zatwierdzone wnioski.",
      "Solo le richieste approvate possono essere eseguite.",
    ],
    "Only the asset owner or assigned lawyer may review this document.": [
      "Nur der Eigentümer des Vermögenswerts oder der zugewiesene Anwalt darf dieses Dokument prüfen.",
      "Alleen de eigenaar van het bezit of de toegewezen advocaat mag dit document beoordelen.",
      "Seul le propriétaire de l’actif ou l’avocat désigné peut examiner ce document.",
      "Ten dokument może sprawdzić tylko właściciel aktywa lub przypisany prawnik.",
      "Solo il proprietario del bene o l’avvocato assegnato può esaminare questo documento.",
    ],
    "Open request not found.": [
      "Offene Anfrage nicht gefunden.",
      "Openstaand verzoek niet gevonden.",
      "Demande ouverte introuvable.",
      "Nie znaleziono otwartego wniosku.",
      "Richiesta aperta non trovata.",
    ],
    "Please complete all fields.": [
      "Bitte füllen Sie alle Felder aus.",
      "Vul alle velden in.",
      "Veuillez remplir tous les champs.",
      "Wypełnij wszystkie pola.",
      "Completa tutti i campi.",
    ],
    "Please enter a valid email address.": [
      "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
      "Voer een geldig e-mailadres in.",
      "Veuillez saisir une adresse e-mail valide.",
      "Wpisz prawidłowy adres e-mail.",
      "Inserisci un indirizzo email valido.",
    ],
    "Please enter your email and password.": [
      "Bitte geben Sie Ihre E-Mail-Adresse und Ihr Passwort ein.",
      "Voer uw e-mailadres en wachtwoord in.",
      "Veuillez saisir votre adresse e-mail et votre mot de passe.",
      "Wpisz adres e-mail i hasło.",
      "Inserisci email e password.",
    ],
    "Please provide a reason of at least five characters.": [
      "Bitte geben Sie einen Grund mit mindestens fünf Zeichen an.",
      "Geef een reden van minimaal vijf tekens op.",
      "Veuillez fournir un motif d’au moins cinq caractères.",
      "Podaj powód składający się z co najmniej pięciu znaków.",
      "Fornisci un motivo di almeno cinque caratteri.",
    ],
    "Request not found or not assigned to you.": [
      "Anfrage nicht gefunden oder Ihnen nicht zugewiesen.",
      "Verzoek niet gevonden of niet aan u toegewezen.",
      "Demande introuvable ou non attribuée à votre compte.",
      "Nie znaleziono wniosku lub nie jest on przypisany do Ciebie.",
      "Richiesta non trovata o non assegnata a te.",
    ],
    "Request not found.": [
      "Anfrage nicht gefunden.",
      "Verzoek niet gevonden.",
      "Demande introuvable.",
      "Nie znaleziono wniosku.",
      "Richiesta non trovata.",
    ],
    "Review note is too long.": [
      "Die Prüfnotiz ist zu lang.",
      "De beoordelingsnotitie is te lang.",
      "La note de vérification est trop longue.",
      "Notatka weryfikacyjna jest za długa.",
      "La nota di revisione è troppo lunga.",
    ],
    "Share must be between 0 and 100, with at most two decimal places.": [
      "Der Anteil muss zwischen 0 und 100 liegen und darf höchstens zwei Dezimalstellen haben.",
      "Het aandeel moet tussen 0 en 100 liggen met maximaal twee decimalen.",
      "La part doit être comprise entre 0 et 100, avec au plus deux décimales.",
      "Udział musi wynosić od 0 do 100 i mieć najwyżej dwa miejsca po przecinku.",
      "La quota deve essere compresa tra 0 e 100, con un massimo di due decimali.",
    ],
    "Something went wrong during login.": [
      "Beim Anmelden ist ein Fehler aufgetreten.",
      "Er is iets misgegaan tijdens het inloggen.",
      "Une erreur s’est produite lors de la connexion.",
      "Wystąpił błąd podczas logowania.",
      "Si è verificato un errore durante l’accesso.",
    ],
    "Something went wrong during registration.": [
      "Bei der Registrierung ist ein Fehler aufgetreten.",
      "Er is iets misgegaan tijdens de registratie.",
      "Une erreur s’est produite lors de l’inscription.",
      "Wystąpił błąd podczas rejestracji.",
      "Si è verificato un errore durante la registrazione.",
    ],
    "Stored file is missing.": [
      "Die gespeicherte Datei fehlt.",
      "Het opgeslagen bestand ontbreekt.",
      "Le fichier stocké est manquant.",
      "Brakuje zapisanego pliku.",
      "Il file archiviato è mancante.",
    ],
    "The beneficiary's assigned share has already been transferred.": [
      "Der zugewiesene Anteil des Begünstigten wurde bereits übertragen.",
      "Het toegewezen aandeel van de begunstigde is al overgedragen.",
      "La part attribuée au bénéficiaire a déjà été transférée.",
      "Przypisany udział beneficjenta został już przekazany.",
      "La quota assegnata al beneficiario è già stata trasferita.",
    ],
    "The current owner does not hold enough ownership to transfer this share.":
      [
        "Der aktuelle Eigentümer besitzt keinen ausreichenden Anteil, um diesen Anteil zu übertragen.",
        "De huidige eigenaar heeft onvoldoende eigendom om dit aandeel over te dragen.",
        "Le propriétaire actuel ne détient pas une part suffisante pour transférer cette part.",
        "Obecny właściciel nie ma wystarczającego udziału, aby przekazać tę część.",
        "L’attuale proprietario non detiene una quota sufficiente per trasferire questa parte.",
      ],
    "The new passwords do not match.": [
      "Die neuen Passwörter stimmen nicht überein.",
      "De nieuwe wachtwoorden komen niet overeen.",
      "Les nouveaux mots de passe ne correspondent pas.",
      "Nowe hasła nie są zgodne.",
      "Le nuove password non corrispondono.",
    ],
    "This beneficiary is already assigned to the asset.": [
      "Dieser Begünstigte ist dem Vermögenswert bereits zugewiesen.",
      "Deze begunstigde is al aan het bezit toegewezen.",
      "Ce bénéficiaire est déjà attribué à cet actif.",
      "Ten beneficjent jest już przypisany do aktywa.",
      "Questo beneficiario è già assegnato al bene.",
    ],
    "This record has no uploaded file.": [
      "Dieser Eintrag enthält keine hochgeladene Datei.",
      "Deze registratie bevat geen geüpload bestand.",
      "Cet enregistrement ne contient aucun fichier téléversé.",
      "Ten wpis nie zawiera przesłanego pliku.",
      "Questo record non contiene file caricati.",
    ],
    "This request is closed.": [
      "Diese Anfrage ist geschlossen.",
      "Dit verzoek is gesloten.",
      "Cette demande est clôturée.",
      "Ten wniosek jest zamknięty.",
      "Questa richiesta è chiusa.",
    ],
    "Too many sign-in attempts. Try again in 15 minutes.": [
      "Zu viele Anmeldeversuche. Versuchen Sie es in 15 Minuten erneut.",
      "Te veel inlogpogingen. Probeer het over 15 minuten opnieuw.",
      "Trop de tentatives de connexion. Réessayez dans 15 minutes.",
      "Zbyt wiele prób logowania. Spróbuj ponownie za 15 minut.",
      "Troppi tentativi di accesso. Riprova tra 15 minuti.",
    ],
    "Total beneficiary shares cannot exceed 100%.": [
      "Die Summe der Begünstigtenanteile darf 100 % nicht überschreiten.",
      "De totale aandelen van begunstigden mogen niet meer dan 100% bedragen.",
      "La somme des parts des bénéficiaires ne peut pas dépasser 100 %.",
      "Łączne udziały beneficjentów nie mogą przekroczyć 100%.",
      "La somma delle quote dei beneficiari non può superare il 100%.",
    ],
    "Transfer rules not found for an asset assigned to your account.": [
      "Für einen Ihrem Konto zugewiesenen Vermögenswert wurden keine Übertragungsregeln gefunden.",
      "Er zijn geen overdrachtsregels gevonden voor een bezit dat aan uw account is toegewezen.",
      "Aucune règle de transfert trouvée pour un actif attribué à votre compte.",
      "Nie znaleziono zasad przekazania dla aktywa przypisanego do Twojego konta.",
      "Non sono state trovate regole di trasferimento per un bene assegnato al tuo account.",
    ],
    "Unsupported account role.": [
      "Nicht unterstützte Kontorolle.",
      "Niet-ondersteunde accountrol.",
      "Rôle de compte non pris en charge.",
      "Nieobsługiwana rola konta.",
      "Ruolo account non supportato.",
    ],
    "You are not logged in.": [
      "Sie sind nicht angemeldet.",
      "U bent niet ingelogd.",
      "Vous n’êtes pas connecté.",
      "Nie jesteś zalogowany.",
      "Non hai effettuato l’accesso.",
    ],
    "You cannot upload documents for this request.": [
      "Sie können für diese Anfrage keine Dokumente hochladen.",
      "U kunt geen documenten voor dit verzoek uploaden.",
      "Vous ne pouvez pas téléverser de documents pour cette demande.",
      "Nie możesz przesyłać dokumentów do tego wniosku.",
      "Non puoi caricare documenti per questa richiesta.",
    ],
    "You do not have permission to view assets.": [
      "Sie haben keine Berechtigung, Vermögenswerte anzuzeigen.",
      "U hebt geen toestemming om bezittingen te bekijken.",
      "Vous n’êtes pas autorisé à consulter les actifs.",
      "Nie masz uprawnień do wyświetlania aktywów.",
      "Non hai il permesso di visualizzare i beni.",
    ],
    "You do not have permission.": [
      "Sie haben keine Berechtigung.",
      "U hebt geen toestemming.",
      "Vous n’avez pas l’autorisation.",
      "Nie masz uprawnień.",
      "Non hai il permesso.",
    ],
    "You have logged out successfully.": [
      "Sie wurden erfolgreich abgemeldet.",
      "U bent succesvol uitgelogd.",
      "Vous vous êtes déconnecté avec succès.",
      "Wylogowano pomyślnie.",
      "Disconnessione completata.",
    ],
    "Your account role is not supported.": [
      "Ihre Kontorolle wird nicht unterstützt.",
      "Uw accountrol wordt niet ondersteund.",
      "Le rôle de votre compte n’est pas pris en charge.",
      "Rola Twojego konta nie jest obsługiwana.",
      "Il ruolo del tuo account non è supportato.",
    ],
    "Your current password is incorrect.": [
      "Ihr aktuelles Passwort ist falsch.",
      "Uw huidige wachtwoord is onjuist.",
      "Votre mot de passe actuel est incorrect.",
      "Obecne hasło jest nieprawidłowe.",
      "La password attuale non è corretta.",
    ],
    "Your new password must be different.": [
      "Ihr neues Passwort muss sich vom bisherigen unterscheiden.",
      "Uw nieuwe wachtwoord moet anders zijn.",
      "Votre nouveau mot de passe doit être différent.",
      "Nowe hasło musi być inne.",
      "La nuova password deve essere diversa.",
    ],
    "Your new password must contain at least 10 characters.": [
      "Ihr neues Passwort muss mindestens 10 Zeichen enthalten.",
      "Uw nieuwe wachtwoord moet minimaal 10 tekens bevatten.",
      "Votre nouveau mot de passe doit contenir au moins 10 caractères.",
      "Nowe hasło musi zawierać co najmniej 10 znaków.",
      "La nuova password deve contenere almeno 10 caratteri.",
    ],
    "Your password has been changed successfully.": [
      "Ihr Passwort wurde erfolgreich geändert.",
      "Uw wachtwoord is succesvol gewijzigd.",
      "Votre mot de passe a été modifié avec succès.",
      "Hasło zostało zmienione pomyślnie.",
      "La password è stata modificata correttamente.",
    ],
    "Your password must contain at least 10 characters.": [
      "Ihr Passwort muss mindestens 10 Zeichen enthalten.",
      "Uw wachtwoord moet minimaal 10 tekens bevatten.",
      "Votre mot de passe doit contenir au moins 10 caractères.",
      "Hasło musi zawierać co najmniej 10 znaków.",
      "La password deve contenere almeno 10 caratteri.",
    ],
    "Your profile has been updated.": [
      "Ihr Profil wurde aktualisiert.",
      "Uw profiel is bijgewerkt.",
      "Votre profil a été mis à jour.",
      "Twój profil został zaktualizowany.",
      "Il tuo profilo è stato aggiornato.",
    ],
  });

  // چند پیام خطای مربوط به نشست، فعال‌سازی حساب و وکیل هم به ترجمه‌ها اضافه شده‌اند.
  // Adds more phrases to legacyThreePhrases (fa, ar, es).
  Object.assign(legacyThreePhrases, {
    "Could not create your session.": [
      "ایجاد نشست شما ممکن نبود.",
      "تعذر إنشاء جلستك.",
      "No se pudo crear tu sesión.",
    ],
    "Could not save your session.": [
      "ذخیره نشست شما ممکن نبود.",
      "تعذر حفظ جلستك.",
      "No se pudo guardar tu sesión.",
    ],
    "Provide a valid activation token and a password of 10–128 characters.": [
      "توکن فعال‌سازی معتبر و رمز عبوری بین ۱۰ تا ۱۲۸ نویسه وارد کنید.",
      "أدخل رمز تفعيل صالحًا وكلمة مرور من ١٠ إلى ١٢٨ حرفًا.",
      "Proporciona un token de activación válido y una contraseña de entre 10 y 128 caracteres.",
    ],
    "Could not load transfer rules.": [
      "بارگذاری قوانین انتقال ممکن نبود.",
      "تعذر تحميل قواعد النقل.",
      "No se pudieron cargar las reglas de transferencia.",
    ],
    "Invalid asset ID.": [
      "شناسه دارایی نامعتبر است.",
      "معرّف الأصل غير صالح.",
      "El ID del activo no es válido.",
    ],
    "Lawyer account not found.": [
      "حساب وکیل پیدا نشد.",
      "لم يتم العثور على حساب المحامي.",
      "No se encontró la cuenta del abogado.",
    ],
  });
  // Adds more phrases to localizedPhrases (de, nl, fr, pl, it).
  Object.assign(localizedPhrases, {
    "Could not create your session.": [
      "Ihre Sitzung konnte nicht erstellt werden.",
      "Uw sessie kon niet worden aangemaakt.",
      "Impossible de créer votre session.",
      "Nie można utworzyć sesji.",
      "Impossibile creare la sessione.",
    ],
    "Could not save your session.": [
      "Ihre Sitzung konnte nicht gespeichert werden.",
      "Uw sessie kon niet worden opgeslagen.",
      "Impossible d’enregistrer votre session.",
      "Nie można zapisać sesji.",
      "Impossibile salvare la sessione.",
    ],
    "Provide a valid activation token and a password of 10–128 characters.": [
      "Geben Sie ein gültiges Aktivierungstoken und ein Passwort mit 10 bis 128 Zeichen ein.",
      "Geef een geldige activeringstoken en een wachtwoord van 10 tot 128 tekens op.",
      "Fournissez un jeton d’activation valide et un mot de passe de 10 à 128 caractères.",
      "Podaj prawidłowy token aktywacyjny i hasło o długości od 10 do 128 znaków.",
      "Fornisci un token di attivazione valido e una password da 10 a 128 caratteri.",
    ],
    "Could not load transfer rules.": [
      "Übertragungsregeln konnten nicht geladen werden.",
      "Overdrachtsregels konden niet worden geladen.",
      "Impossible de charger les règles de transfert.",
      "Nie można załadować zasad przekazania.",
      "Impossibile caricare le regole di trasferimento.",
    ],
    "Invalid asset ID.": [
      "Ungültige Vermögenswert-ID.",
      "Ongeldige bezits-ID.",
      "ID d’actif invalide.",
      "Nieprawidłowy identyfikator aktywa.",
      "ID del bene non valido.",
    ],
    "Lawyer account not found.": [
      "Anwaltskonto nicht gefunden.",
      "Advocatenaccount niet gevonden.",
      "Compte avocat introuvable.",
      "Nie znaleziono konta prawnika.",
      "Account dell’avvocato non trovato.",
    ],
  });

  // کد عملیات و جزئیات خودکاری که در گزارش فعالیت‌ها ثبت می‌شوند، با الگوهای مشخص ترجمه می‌شوند.
  // Adds more phrases to legacyThreePhrases (fa, ar, es).
  Object.assign(legacyThreePhrases, {
    "ASSET CREATED": ["دارایی ایجاد شد", "تم إنشاء الأصل", "ACTIVO CREADO"],
    "BENEFICIARY ASSIGNED": [
      "وارث تخصیص یافت",
      "تم تعيين المستفيد",
      "BENEFICIARIO ASIGNADO",
    ],
    "LAWYER INVITED": [
      "از وکیل دعوت شد",
      "تمت دعوة المحامي",
      "ABOGADO INVITADO",
    ],
    "LAWYER ACCOUNT ACTIVATED": [
      "حساب وکیل فعال شد",
      "تم تفعيل حساب المحامي",
      "CUENTA DE ABOGADO ACTIVADA",
    ],
    "LAWYER ASSIGNED": [
      "وکیل تخصیص یافت",
      "تم تعيين المحامي",
      "ABOGADO ASIGNADO",
    ],
    "LAWYER REMOVED": [
      "تخصیص وکیل حذف شد",
      "تمت إزالة المحامي",
      "ABOGADO ELIMINADO",
    ],
    "BENEFICIARY CREATED": [
      "وارث ایجاد شد",
      "تم إنشاء المستفيد",
      "BENEFICIARIO CREADO",
    ],
    "TRANSFER RULES UPDATED": [
      "قوانین انتقال به‌روزرسانی شد",
      "تم تحديث قواعد النقل",
      "REGLAS DE TRANSFERENCIA ACTUALIZADAS",
    ],
    "DOCUMENT UPLOADED": [
      "سند بارگذاری شد",
      "تم تحميل المستند",
      "DOCUMENTO SUBIDO",
    ],
    "DOCUMENT ADDED": [
      "سند اضافه شد",
      "تمت إضافة المستند",
      "DOCUMENTO AÑADIDO",
    ],
    "DOCUMENT REVIEWED": [
      "سند بررسی شد",
      "تمت مراجعة المستند",
      "DOCUMENTO REVISADO",
    ],
    "DOCUMENT DELETED": ["سند حذف شد", "تم حذف المستند", "DOCUMENTO ELIMINADO"],
    "REQUEST CREATED": [
      "درخواست ایجاد شد",
      "تم إنشاء الطلب",
      "SOLICITUD CREADA",
    ],
    "BENEFICIARY APPROVED": [
      "وارث تأیید کرد",
      "وافق المستفيد",
      "BENEFICIARIO APROBÓ",
    ],
    "BENEFICIARY REJECTED": [
      "وارث رد کرد",
      "رفض المستفيد",
      "BENEFICIARIO RECHAZÓ",
    ],
    "REQUEST REVIEWED": [
      "درخواست بررسی شد",
      "تمت مراجعة الطلب",
      "SOLICITUD REVISADA",
    ],
    "REQUEST LAWYER VERIFIED": [
      "درخواست توسط وکیل تأیید شد",
      "تحقق المحامي من الطلب",
      "SOLICITUD VERIFICADA POR ABOGADO",
    ],
    "REQUEST ADMIN APPROVED": [
      "اجرای درخواست توسط مدیر تأیید شد",
      "وافق المسؤول على تنفيذ الطلب",
      "EJECUCIÓN APROBADA POR ADMINISTRADOR",
    ],
    "OWNERSHIP TRANSFER EXECUTED": [
      "انتقال مالکیت اجرا شد",
      "تم تنفيذ نقل الملكية",
      "TRANSFERENCIA DE PROPIEDAD EJECUTADA",
    ],
    "Created asset: {{name}} (ID: {{id}})": [
      "دارایی ایجاد شد: {{name}} (شناسه: {{id}})",
      "تم إنشاء الأصل: {{name}} (المعرّف: {{id}})",
      "Activo creado: {{name}} (ID: {{id}})",
    ],
    "Assigned beneficiary {{beneficiary}} to asset {{asset}} with {{share}}% share.":
      [
        "وارث {{beneficiary}} با سهم {{share}}٪ به دارایی {{asset}} تخصیص یافت.",
        "تم تعيين المستفيد {{beneficiary}} للأصل {{asset}} بحصة {{share}}٪.",
        "Beneficiario {{beneficiary}} asignado al activo {{asset}} con una participación del {{share}} %.",
      ],
    "Created lawyer invitation for {{email}}": [
      "دعوت‌نامه وکیل برای {{email}} ایجاد شد",
      "تم إنشاء دعوة للمحامي {{email}}",
      "Invitación de abogado creada para {{email}}",
    ],
    "Lawyer activated their account.": [
      "وکیل حساب خود را فعال کرد.",
      "قام المحامي بتفعيل حسابه.",
      "El abogado activó su cuenta.",
    ],
    "Assigned lawyer {{lawyer}} to asset {{asset}}": [
      "وکیل {{lawyer}} به دارایی {{asset}} تخصیص یافت",
      "تم تعيين المحامي {{lawyer}} للأصل {{asset}}",
      "Abogado {{lawyer}} asignado al activo {{asset}}",
    ],
    "Removed lawyer {{lawyer}} from asset {{asset}}": [
      "وکیل {{lawyer}} از دارایی {{asset}} حذف شد",
      "تمت إزالة المحامي {{lawyer}} من الأصل {{asset}}",
      "Abogado {{lawyer}} eliminado del activo {{asset}}",
    ],
    "Administrator approved execution of request {{id}} with note: {{note}}": [
      "مدیر سامانه اجرای درخواست {{id}} را با یادداشت زیر تأیید کرد: {{note}}",
      "وافق المسؤول على تنفيذ الطلب {{id}} مع الملاحظة: {{note}}",
      "El administrador aprobó la ejecución de la solicitud {{id}} con la nota: {{note}}",
    ],
    "Created beneficiary account: {{email}}": [
      "حساب وارث ایجاد شد: {{email}}",
      "تم إنشاء حساب المستفيد: {{email}}",
      "Cuenta de beneficiario creada: {{email}}",
    ],
    "Updated transfer rules for asset {{asset}}": [
      "قوانین انتقال دارایی {{asset}} به‌روزرسانی شد",
      "تم تحديث قواعد نقل الأصل {{asset}}",
      "Reglas de transferencia actualizadas para el activo {{asset}}",
    ],
    "Uploaded {{title}} ({{filename}})": [
      "{{title}} بارگذاری شد ({{filename}})",
      "تم تحميل {{title}} ({{filename}})",
      "Se subió {{title}} ({{filename}})",
    ],
    "Added document record: {{title}}": [
      "سابقه سند اضافه شد: {{title}}",
      "تمت إضافة سجل المستند: {{title}}",
      "Registro de documento añadido: {{title}}",
    ],
    "Reviewed document {{id}}: {{title}}": [
      "سند {{id}} بررسی شد: {{title}}",
      "تمت مراجعة المستند {{id}}: {{title}}",
      "Documento {{id}} revisado: {{title}}",
    ],
    "Deleted document record: {{title}}": [
      "سابقه سند حذف شد: {{title}}",
      "تم حذف سجل المستند: {{title}}",
      "Registro de documento eliminado: {{title}}",
    ],
    "Created request {{id}} for asset {{asset}}": [
      "درخواست {{id}} برای دارایی {{asset}} ایجاد شد",
      "تم إنشاء الطلب {{id}} للأصل {{asset}}",
      "Solicitud {{id}} creada para el activo {{asset}}",
    ],
    "Beneficiary {{id}} {{decision}} request {{request}}": [
      "وارث {{id}} درخواست {{request}} را {{decision}} کرد",
      "قام المستفيد {{id}} بـ{{decision}} الطلب {{request}}",
      "El beneficiario {{id}} {{decision}} la solicitud {{request}}",
    ],
    "Request {{id}} moved to {{status}}": [
      "درخواست {{id}} به وضعیت {{status}} منتقل شد",
      "تم نقل الطلب {{id}} إلى الحالة {{status}}",
      "La solicitud {{id}} pasó al estado {{status}}",
    ],
    "Lawyer verified request {{id}}": [
      "وکیل درخواست {{id}} را تأیید کرد",
      "تحقق المحامي من الطلب {{id}}",
      "El abogado verificó la solicitud {{id}}",
    ],
    "Administrator approved execution of request {{id}}": [
      "مدیر سامانه اجرای درخواست {{id}} را تأیید کرد",
      "وافق المسؤول على تنفيذ الطلب {{id}}",
      "El administrador aprobó la ejecución de la solicitud {{id}}",
    ],
    "Transferred {{share}}% of asset {{asset}} to beneficiary {{beneficiary}}; certificate {{certificate}}; SHA-256 {{hash}}":
      [
        "{{share}}٪ از دارایی {{asset}} به وارث {{beneficiary}} منتقل شد؛ گواهی {{certificate}}؛ SHA-256 {{hash}}",
        "تم نقل {{share}}٪ من الأصل {{asset}} إلى المستفيد {{beneficiary}}؛ الشهادة {{certificate}}؛ SHA-256 {{hash}}",
        "Se transfirió el {{share}} % del activo {{asset}} al beneficiario {{beneficiary}}; certificado {{certificate}}; SHA-256 {{hash}}",
      ],
  });
  // Adds more phrases to localizedPhrases (de, nl, fr, pl, it).
  Object.assign(localizedPhrases, {
    "ASSET CREATED": [
      "VERMÖGENSWERT ERSTELLT",
      "BEZIT AANGEMAAKT",
      "ACTIF CRÉÉ",
      "UTWORZONO AKTYWO",
      "BENE CREATO",
    ],
    "BENEFICIARY ASSIGNED": [
      "BEGÜNSTIGTER ZUGEWIESEN",
      "BEGUNSTIGDE TOEGEWEZEN",
      "BÉNÉFICIAIRE ATTRIBUÉ",
      "PRZYPISANO BENEFICJENTA",
      "BENEFICIARIO ASSEGNATO",
    ],
    "LAWYER INVITED": [
      "ANWALT EINGELADEN",
      "ADVOCAAT UITGENODIGD",
      "AVOCAT INVITÉ",
      "ZAPROSZONO PRAWNIKA",
      "AVVOCATO INVITATO",
    ],
    "LAWYER ACCOUNT ACTIVATED": [
      "ANWALTSKONTO AKTIVIERT",
      "ADVOCAATACCOUNT GEACTIVEERD",
      "COMPTE AVOCAT ACTIVÉ",
      "AKTYWOWANO KONTO PRAWNIKA",
      "ACCOUNT AVVOCATO ATTIVATO",
    ],
    "LAWYER ASSIGNED": [
      "ANWALT ZUGEWIESEN",
      "ADVOCAAT TOEGEWEZEN",
      "AVOCAT ATTRIBUÉ",
      "PRZYPISANO PRAWNIKA",
      "AVVOCATO ASSEGNATO",
    ],
    "LAWYER REMOVED": [
      "ANWALT ENTFERNT",
      "ADVOCAAT VERWIJDERD",
      "AVOCAT RETIRÉ",
      "USUNIĘTO PRAWNIKA",
      "AVVOCATO RIMOSSO",
    ],
    "BENEFICIARY CREATED": [
      "BEGÜNSTIGTER ERSTELLT",
      "BEGUNSTIGDE AANGEMAAKT",
      "BÉNÉFICIAIRE CRÉÉ",
      "UTWORZONO BENEFICJENTA",
      "BENEFICIARIO CREATO",
    ],
    "TRANSFER RULES UPDATED": [
      "ÜBERTRAGUNGSREGELN AKTUALISIERT",
      "OVERDRACHTSREGELS BIJGEWERKT",
      "RÈGLES DE TRANSFERT MISES À JOUR",
      "ZAKTUALIZOWANO ZASADY PRZEKAZANIA",
      "REGOLE DI TRASFERIMENTO AGGIORNATE",
    ],
    "DOCUMENT UPLOADED": [
      "DOKUMENT HOCHGELADEN",
      "DOCUMENT GEÜPLOAD",
      "DOCUMENT TÉLÉVERSÉ",
      "PRZESŁANO DOKUMENT",
      "DOCUMENTO CARICATO",
    ],
    "DOCUMENT ADDED": [
      "DOKUMENT HINZUGEFÜGT",
      "DOCUMENT TOEGEVOEGD",
      "DOCUMENT AJOUTÉ",
      "DODANO DOKUMENT",
      "DOCUMENTO AGGIUNTO",
    ],
    "DOCUMENT REVIEWED": [
      "DOKUMENT GEPRÜFT",
      "DOCUMENT BEOORDEELD",
      "DOCUMENT EXAMINÉ",
      "SPRAWDZONO DOKUMENT",
      "DOCUMENTO ESAMINATO",
    ],
    "DOCUMENT DELETED": [
      "DOKUMENT GELÖSCHT",
      "DOCUMENT VERWIJDERD",
      "DOCUMENT SUPPRIMÉ",
      "USUNIĘTO DOKUMENT",
      "DOCUMENTO ELIMINATO",
    ],
    "REQUEST CREATED": [
      "ANFRAGE ERSTELLT",
      "VERZOEK AANGEMAAKT",
      "DEMANDE CRÉÉE",
      "UTWORZONO WNIOSEK",
      "RICHIESTA CREATA",
    ],
    "BENEFICIARY APPROVED": [
      "BEGÜNSTIGTER HAT ZUGESTIMMT",
      "BEGUNSTIGDE HEEFT GOEDGEKEURD",
      "BÉNÉFICIAIRE A APPROUVÉ",
      "BENEFICJENT ZATWIERDZIŁ",
      "BENEFICIARIO HA APPROVATO",
    ],
    "BENEFICIARY REJECTED": [
      "BEGÜNSTIGTER HAT ABGELEHNT",
      "BEGUNSTIGDE HEEFT AFGEWEZEN",
      "BÉNÉFICIAIRE A REFUSÉ",
      "BENEFICJENT ODRZUCIŁ",
      "BENEFICIARIO HA RIFIUTATO",
    ],
    "REQUEST REVIEWED": [
      "ANFRAGE GEPRÜFT",
      "VERZOEK BEOORDEELD",
      "DEMANDE EXAMINÉE",
      "WNIOSEK SPRAWDZONY",
      "RICHIESTA ESAMINATA",
    ],
    "REQUEST LAWYER VERIFIED": [
      "ANFRAGE VOM ANWALT VERIFIZIERT",
      "VERZOEK DOOR ADVOCAAT GEVERIFIEERD",
      "DEMANDE VÉRIFIÉE PAR L’AVOCAT",
      "WNIOSEK ZWERYFIKOWANY PRZEZ PRAWNIKA",
      "RICHIESTA VERIFICATA DALL’AVVOCATO",
    ],
    "REQUEST ADMIN APPROVED": [
      "AUSFÜHRUNG VOM ADMINISTRATOR GENEHMIGT",
      "UITVOERING GOEDGEKEURD DOOR BEHEERDER",
      "EXÉCUTION APPROUVÉE PAR L’ADMINISTRATEUR",
      "WYKONANIE ZATWIERDZONE PRZEZ ADMINISTRATORA",
      "ESECUZIONE APPROVATA DALL’AMMINISTRATORE",
    ],
    "OWNERSHIP TRANSFER EXECUTED": [
      "EIGENTUMSÜBERTRAGUNG AUSGEFÜHRT",
      "EIGENDOMSOVERDRACHT UITGEVOERD",
      "TRANSFERT DE PROPRIÉTÉ EXÉCUTÉ",
      "WYKONANO PRZENIESIENIE WŁASNOŚCI",
      "TRASFERIMENTO DI PROPRIETÀ ESEGUITO",
    ],
    "Created asset: {{name}} (ID: {{id}})": [
      "Vermögenswert erstellt: {{name}} (ID: {{id}})",
      "Bezit aangemaakt: {{name}} (ID: {{id}})",
      "Actif créé : {{name}} (ID : {{id}})",
      "Utworzono aktywo: {{name}} (ID: {{id}})",
      "Bene creato: {{name}} (ID: {{id}})",
    ],
    "Assigned beneficiary {{beneficiary}} to asset {{asset}} with {{share}}% share.":
      [
        "Begünstigter {{beneficiary}} dem Vermögenswert {{asset}} mit einem Anteil von {{share}} % zugewiesen.",
        "Begunstigde {{beneficiary}} toegewezen aan bezit {{asset}} met een aandeel van {{share}}%.",
        "Bénéficiaire {{beneficiary}} attribué à l’actif {{asset}} avec une part de {{share}} %.",
        "Przypisano beneficjenta {{beneficiary}} do aktywa {{asset}} z udziałem {{share}}%.",
        "Beneficiario {{beneficiary}} assegnato al bene {{asset}} con quota del {{share}}%.",
      ],
    "Created lawyer invitation for {{email}}": [
      "Anwaltseinladung für {{email}} erstellt",
      "Advocatenuitnodiging aangemaakt voor {{email}}",
      "Invitation d’avocat créée pour {{email}}",
      "Utworzono zaproszenie dla prawnika {{email}}",
      "Creato invito per l’avvocato {{email}}",
    ],
    "Lawyer activated their account.": [
      "Der Anwalt hat sein Konto aktiviert.",
      "De advocaat heeft zijn account geactiveerd.",
      "L’avocat a activé son compte.",
      "Prawnik aktywował swoje konto.",
      "L’avvocato ha attivato il proprio account.",
    ],
    "Assigned lawyer {{lawyer}} to asset {{asset}}": [
      "Anwalt {{lawyer}} dem Vermögenswert {{asset}} zugewiesen",
      "Advocaat {{lawyer}} toegewezen aan bezit {{asset}}",
      "Avocat {{lawyer}} attribué à l’actif {{asset}}",
      "Przypisano prawnika {{lawyer}} do aktywa {{asset}}",
      "Avvocato {{lawyer}} assegnato al bene {{asset}}",
    ],
    "Removed lawyer {{lawyer}} from asset {{asset}}": [
      "Anwalt {{lawyer}} vom Vermögenswert {{asset}} entfernt",
      "Advocaat {{lawyer}} verwijderd van bezit {{asset}}",
      "Avocat {{lawyer}} retiré de l’actif {{asset}}",
      "Usunięto prawnika {{lawyer}} z aktywa {{asset}}",
      "Avvocato {{lawyer}} rimosso dal bene {{asset}}",
    ],
    "Administrator approved execution of request {{id}} with note: {{note}}": [
      "Administrator hat die Ausführung der Anfrage {{id}} mit folgender Notiz genehmigt: {{note}}",
      "Beheerder keurde de uitvoering van verzoek {{id}} goed met de notitie: {{note}}",
      "L’administrateur a approuvé l’exécution de la demande {{id}} avec la note : {{note}}",
      "Administrator zatwierdził wykonanie wniosku {{id}} z notatką: {{note}}",
      "L’amministratore ha approvato l’esecuzione della richiesta {{id}} con la nota: {{note}}",
    ],
    "Created beneficiary account: {{email}}": [
      "Begünstigtenkonto erstellt: {{email}}",
      "Begunstigdenaccount aangemaakt: {{email}}",
      "Compte bénéficiaire créé : {{email}}",
      "Utworzono konto beneficjenta: {{email}}",
      "Creato account beneficiario: {{email}}",
    ],
    "Updated transfer rules for asset {{asset}}": [
      "Übertragungsregeln für Vermögenswert {{asset}} aktualisiert",
      "Overdrachtsregels voor bezit {{asset}} bijgewerkt",
      "Règles de transfert mises à jour pour l’actif {{asset}}",
      "Zaktualizowano zasady przekazania aktywa {{asset}}",
      "Regole di trasferimento aggiornate per il bene {{asset}}",
    ],
    "Uploaded {{title}} ({{filename}})": [
      "{{title}} hochgeladen ({{filename}})",
      "{{title}} geüpload ({{filename}})",
      "{{title}} téléversé ({{filename}})",
      "Przesłano {{title}} ({{filename}})",
      "Caricato {{title}} ({{filename}})",
    ],
    "Added document record: {{title}}": [
      "Dokumenteintrag hinzugefügt: {{title}}",
      "Documentregistratie toegevoegd: {{title}}",
      "Enregistrement de document ajouté : {{title}}",
      "Dodano wpis dokumentu: {{title}}",
      "Aggiunta registrazione documento: {{title}}",
    ],
    "Reviewed document {{id}}: {{title}}": [
      "Dokument {{id}} geprüft: {{title}}",
      "Document {{id}} beoordeeld: {{title}}",
      "Document {{id}} examiné : {{title}}",
      "Sprawdzono dokument {{id}}: {{title}}",
      "Esaminato documento {{id}}: {{title}}",
    ],
    "Deleted document record: {{title}}": [
      "Dokumenteintrag gelöscht: {{title}}",
      "Documentregistratie verwijderd: {{title}}",
      "Enregistrement de document supprimé : {{title}}",
      "Usunięto wpis dokumentu: {{title}}",
      "Eliminata registrazione documento: {{title}}",
    ],
    "Created request {{id}} for asset {{asset}}": [
      "Anfrage {{id}} für Vermögenswert {{asset}} erstellt",
      "Verzoek {{id}} aangemaakt voor bezit {{asset}}",
      "Demande {{id}} créée pour l’actif {{asset}}",
      "Utworzono wniosek {{id}} dla aktywa {{asset}}",
      "Creata richiesta {{id}} per il bene {{asset}}",
    ],
    "Beneficiary {{id}} {{decision}} request {{request}}": [
      "Begünstigter {{id}} hat Anfrage {{request}} {{decision}}",
      "Begunstigde {{id}} heeft verzoek {{request}} {{decision}}",
      "Le bénéficiaire {{id}} a {{decision}} la demande {{request}}",
      "Beneficjent {{id}} {{decision}} wniosek {{request}}",
      "Il beneficiario {{id}} ha {{decision}} la richiesta {{request}}",
    ],
    "Request {{id}} moved to {{status}}": [
      "Anfrage {{id}} auf {{status}} gesetzt",
      "Verzoek {{id}} gewijzigd naar {{status}}",
      "Demande {{id}} passée à l’état {{status}}",
      "Wniosek {{id}} przeniesiono do stanu {{status}}",
      "Richiesta {{id}} spostata a {{status}}",
    ],
    "Lawyer verified request {{id}}": [
      "Anwalt hat Anfrage {{id}} verifiziert",
      "Advocaat heeft verzoek {{id}} geverifieerd",
      "L’avocat a vérifié la demande {{id}}",
      "Prawnik zweryfikował wniosek {{id}}",
      "L’avvocato ha verificato la richiesta {{id}}",
    ],
    "Administrator approved execution of request {{id}}": [
      "Administrator hat die Ausführung der Anfrage {{id}} genehmigt",
      "Beheerder heeft de uitvoering van verzoek {{id}} goedgekeurd",
      "L’administrateur a approuvé l’exécution de la demande {{id}}",
      "Administrator zatwierdził wykonanie wniosku {{id}}",
      "L’amministratore ha approvato l’esecuzione della richiesta {{id}}",
    ],
    "Transferred {{share}}% of asset {{asset}} to beneficiary {{beneficiary}}; certificate {{certificate}}; SHA-256 {{hash}}":
      [
        "{{share}} % von Vermögenswert {{asset}} an Begünstigten {{beneficiary}} übertragen; Zertifikat {{certificate}}; SHA-256 {{hash}}",
        "{{share}}% van bezit {{asset}} overgedragen aan begunstigde {{beneficiary}}; certificaat {{certificate}}; SHA-256 {{hash}}",
        "{{share}} % de l’actif {{asset}} transféré au bénéficiaire {{beneficiary}} ; certificat {{certificate}} ; SHA-256 {{hash}}",
        "Przekazano {{share}}% aktywa {{asset}} beneficjentowi {{beneficiary}}; certyfikat {{certificate}}; SHA-256 {{hash}}",
        "Trasferito il {{share}}% del bene {{asset}} al beneficiario {{beneficiary}}; certificato {{certificate}}; SHA-256 {{hash}}",
      ],
  });

  // پیام‌های پویای API که سمت سرور مقدارگذاری می‌شوند هم با الگوهای ترجمه پردازش می‌شوند.
  // Adds more phrases to legacyThreePhrases (fa, ar, es).
  Object.assign(legacyThreePhrases, {
    approved: ["تأییدشده", "موافق عليه", "aprobado"],
    rejected: ["ردشده", "مرفوض", "rechazado"],
    "Cooling-off period ends {{date}}.": [
      "دوره انتظار در {{date}} به پایان می‌رسد.",
      "تنتهي فترة الانتظار في {{date}}.",
      "El período de espera termina el {{date}}.",
    ],
    "The {{setting}} setting must be true or false.": [
      "تنظیم {{setting}} باید درست یا نادرست باشد.",
      "يجب أن يكون إعداد {{setting}} صحيحًا أو خاطئًا.",
      "La opción {{setting}} debe ser verdadera o falsa.",
    ],
    "beneficiary approval": [
      "تأیید وارث",
      "موافقة المستفيد",
      "aprobación del beneficiario",
    ],
    "all beneficiaries must approve": [
      "همه وارثان باید تأیید کنند",
      "يجب أن يوافق جميع المستفيدين",
      "todos los beneficiarios deben aprobar",
    ],
    "lawyer verification": [
      "بررسی وکیل",
      "تحقق المحامي",
      "verificación del abogado",
    ],
    "death certificate requirement": [
      "الزام گواهی فوت",
      "اشتراط شهادة الوفاة",
      "requisito de certificado de defunción",
    ],
    "identity document requirement": [
      "الزام مدرک هویتی",
      "اشتراط وثيقة الهوية",
      "requisito de documento de identidad",
    ],
    "administrator execution approval": [
      "تأیید اجرای مدیر سامانه",
      "موافقة المسؤول على التنفيذ",
      "aprobación de ejecución del administrador",
    ],
  });
  // Adds more phrases to localizedPhrases (de, nl, fr, pl, it).
  Object.assign(localizedPhrases, {
    approved: [
      "genehmigt",
      "goedgekeurd",
      "approuvé",
      "zatwierdzono",
      "approvato",
    ],
    rejected: ["abgelehnt", "afgewezen", "rejeté", "odrzucono", "rifiutato"],
    "Cooling-off period ends {{date}}.": [
      "Die Wartefrist endet am {{date}}.",
      "De bedenktijd eindigt op {{date}}.",
      "Le délai de réflexion prend fin le {{date}}.",
      "Okres karencji kończy się {{date}}.",
      "Il periodo di attesa termina il {{date}}.",
    ],
    "The {{setting}} setting must be true or false.": [
      "Die Einstellung {{setting}} muss wahr oder falsch sein.",
      "De instelling {{setting}} moet waar of onwaar zijn.",
      "Le paramètre {{setting}} doit être vrai ou faux.",
      "Ustawienie {{setting}} musi mieć wartość prawda lub fałsz.",
      "L’impostazione {{setting}} deve essere vera o falsa.",
    ],
    "beneficiary approval": [
      "Zustimmung des Begünstigten",
      "goedkeuring van de begunstigde",
      "approbation du bénéficiaire",
      "zgoda beneficjenta",
      "approvazione del beneficiario",
    ],
    "all beneficiaries must approve": [
      "alle Begünstigten müssen zustimmen",
      "alle begunstigden moeten goedkeuren",
      "tous les bénéficiaires doivent approuver",
      "wszyscy beneficjenci muszą zatwierdzić",
      "tutti i beneficiari devono approvare",
    ],
    "lawyer verification": [
      "anwaltliche Prüfung",
      "verificatie door advocaat",
      "vérification par un avocat",
      "weryfikacja prawnika",
      "verifica dell’avvocato",
    ],
    "death certificate requirement": [
      "Sterbeurkundenpflicht",
      "vereiste overlijdensakte",
      "exigence de certificat de décès",
      "wymóg aktu zgonu",
      "requisito del certificato di morte",
    ],
    "identity document requirement": [
      "Identitätsnachweispflicht",
      "vereist identiteitsbewijs",
      "exigence de pièce d’identité",
      "wymóg dokumentu tożsamości",
      "requisito del documento d’identità",
    ],
    "administrator execution approval": [
      "Ausführungsfreigabe durch den Administrator",
      "uitvoeringsgoedkeuring van de beheerder",
      "approbation de l’exécution par l’administrateur",
      "zgoda administratora na wykonanie",
      "approvazione dell’esecuzione da parte dell’amministratore",
    ],
  });

  // برچسب فیلدهای گواهی و گزینه‌های چاپ و بازگشت برای همه زبان‌ها ترجمه شده‌اند.
  // Adds more phrases to legacyThreePhrases (fa, ar, es).
  Object.assign(legacyThreePhrases, {
    "Transferred from": ["انتقال از", "تم النقل من", "Transferido desde"],
    "Transferred to": ["انتقال به", "تم النقل إلى", "Transferido a"],
    "Ownership transferred": [
      "مالکیت منتقل‌شده",
      "الملكية المنقولة",
      "Propiedad transferida",
    ],
    "Request reference": [
      "مرجع درخواست",
      "مرجع الطلب",
      "Referencia de solicitud",
    ],
    "Request date": ["تاریخ درخواست", "تاريخ الطلب", "Fecha de solicitud"],
    "Print certificate": ["چاپ گواهی", "طباعة الشهادة", "Imprimir certificado"],
    "Back to requests": [
      "بازگشت به درخواست‌ها",
      "العودة إلى الطلبات",
      "Volver a las solicitudes",
    ],
  });
  // Adds more phrases to localizedPhrases (de, nl, fr, pl, it).
  Object.assign(localizedPhrases, {
    "Transferred from": [
      "Übertragen von",
      "Overgedragen van",
      "Transféré de",
      "Przeniesiono od",
      "Trasferito da",
    ],
    "Transferred to": [
      "Übertragen an",
      "Overgedragen aan",
      "Transféré à",
      "Przeniesiono do",
      "Trasferito a",
    ],
    "Ownership transferred": [
      "Übertragenes Eigentum",
      "Overgedragen eigendom",
      "Propriété transférée",
      "Przeniesiona własność",
      "Proprietà trasferita",
    ],
    "Request reference": [
      "Anfragenreferenz",
      "Verzoekreferentie",
      "Référence de la demande",
      "Numer referencyjny wniosku",
      "Riferimento richiesta",
    ],
    "Request date": [
      "Anfragedatum",
      "Verzoekdatum",
      "Date de la demande",
      "Data wniosku",
      "Data della richiesta",
    ],
    "Print certificate": [
      "Zertifikat drucken",
      "Certificaat afdrukken",
      "Imprimer le certificat",
      "Drukuj certyfikat",
      "Stampa certificato",
    ],
    "Back to requests": [
      "Zurück zu den Anfragen",
      "Terug naar verzoeken",
      "Retour aux demandes",
      "Wróć do wniosków",
      "Torna alle richieste",
    ],
  });

  // کدهای نقش که به‌صورت حروف کوچک از API می‌آیند هم به برچسب ترجمه‌شده تبدیل می‌شوند.
  // Adds more phrases to legacyThreePhrases (fa, ar, es).
  Object.assign(legacyThreePhrases, {
    owner: ["مالک", "مالك", "propietario"],
    beneficiary: ["وارث", "مستفيد", "beneficiario"],
    lawyer: ["وکیل", "محامٍ", "abogado"],
    admin: ["مدیر سامانه", "المسؤول", "administrador"],
    User: ["کاربر", "مستخدم", "Usuario"],
    Admin: ["مدیر سامانه", "المسؤول", "Administrador"],
    "authorized reviewer": [
      "بررسی‌کننده مجاز",
      "مراجع مخول",
      "revisor autorizado",
    ],
  });
  // Adds more phrases to localizedPhrases (de, nl, fr, pl, it).
  Object.assign(localizedPhrases, {
    owner: [
      "Eigentümer",
      "eigenaar",
      "propriétaire",
      "właściciel",
      "proprietario",
    ],
    beneficiary: [
      "Begünstigter",
      "begunstigde",
      "bénéficiaire",
      "beneficjent",
      "beneficiario",
    ],
    lawyer: ["Anwalt", "advocaat", "avocat", "prawnik", "avvocato"],
    admin: [
      "Administrator",
      "beheerder",
      "administrateur",
      "administrator",
      "amministratore",
    ],
    User: ["Benutzer", "Gebruiker", "Utilisateur", "Użytkownik", "Utente"],
    Admin: [
      "Administrator",
      "Beheerder",
      "Administrateur",
      "Administrator",
      "Amministratore",
    ],
    "authorized reviewer": [
      "autorisierter Prüfer",
      "bevoegde beoordelaar",
      "examinateur autorisé",
      "uprawniony weryfikator",
      "revisore autorizzato",
    ],
  });

  // وضعیت‌ها و نوع دارایی‌های دیگری که ممکن است در جدول یا پاسخ API دیده شوند هم پوشش داده شده‌اند.
  // Adds more phrases to legacyThreePhrases (fa, ar, es).
  Object.assign(legacyThreePhrases, {
    Inactive: ["غیرفعال", "غير نشط", "Inactivo"],
    "Bank Account": ["حساب بانکی", "حساب مصرفي", "Cuenta bancaria"],
    Cryptocurrency: ["رمزارز", "عملة مشفرة", "Criptomoneda"],
  });
  // Adds more phrases to localizedPhrases (de, nl, fr, pl, it).
  Object.assign(localizedPhrases, {
    Inactive: ["Inaktiv", "Inactief", "Inactif", "Nieaktywny", "Inattivo"],
    "Bank Account": [
      "Bankkonto",
      "Bankrekening",
      "Compte bancaire",
      "Konto bankowe",
      "Conto bancario",
    ],
    Cryptocurrency: [
      "Kryptowährung",
      "Cryptovaluta",
      "Cryptomonnaie",
      "Kryptowaluta",
      "Criptovaluta",
    ],
  });

  // برچسب پیش‌فرض سوابق و مدارک برای مواقعی که دارایی مشخصی وجود ندارد.
  // Adds more phrases to legacyThreePhrases (fa, ar, es).
  Object.assign(legacyThreePhrases, {
    "General record": ["سابقه عمومی", "سجل عام", "Registro general"],
  });
  // Adds more phrases to localizedPhrases (de, nl, fr, pl, it).
  Object.assign(localizedPhrases, {
    "General record": [
      "Allgemeiner Eintrag",
      "Algemene registratie",
      "Enregistrement général",
      "Wpis ogólny",
      "Registrazione generale",
    ],
  });

  // برچسب‌های دسترس‌پذیری منوی پیمایش هم ترجمه می‌شوند، نه فقط متنی که روی صفحه دیده می‌شود.
  // Adds more phrases to legacyThreePhrases (fa, ar, es).
  Object.assign(legacyThreePhrases, {
    "LEGACY home": [
      "صفحه اصلی LEGACY",
      "الصفحة الرئيسية لـ LEGACY",
      "Inicio de LEGACY",
    ],
    "Open navigation": [
      "باز کردن پیمایش",
      "فتح قائمة التنقل",
      "Abrir navegación",
    ],
    "Primary navigation": [
      "پیمایش اصلی",
      "التنقل الرئيسي",
      "Navegación principal",
    ],
    "Switch theme": ["تغییر پوسته", "تبديل المظهر", "Cambiar tema"],
    "How to use LEGACY": [
      "نحوه استفاده از LEGACY",
      "كيفية استخدام LEGACY",
      "Cómo usar LEGACY",
    ],
  });
  // Adds more phrases to localizedPhrases (de, nl, fr, pl, it).
  Object.assign(localizedPhrases, {
    "LEGACY home": [
      "LEGACY-Startseite",
      "LEGACY-homepagina",
      "Accueil LEGACY",
      "Strona główna LEGACY",
      "Home LEGACY",
    ],
    "Open navigation": [
      "Navigation öffnen",
      "Navigatie openen",
      "Ouvrir la navigation",
      "Otwórz nawigację",
      "Apri la navigazione",
    ],
    "Primary navigation": [
      "Hauptnavigation",
      "Primaire navigatie",
      "Navigation principale",
      "Nawigacja główna",
      "Navigazione principale",
    ],
    "Switch theme": [
      "Design wechseln",
      "Thema wijzigen",
      "Changer de thème",
      "Zmień motyw",
      "Cambia tema",
    ],
    "How to use LEGACY": [
      "LEGACY verwenden",
      "LEGACY gebruiken",
      "Comment utiliser LEGACY",
      "Jak korzystać z LEGACY",
      "Come usare LEGACY",
    ],
  });

  // Start language. The saved choice from localStorage is read next, before the page paints, to avoid an English flash.
  let currentLanguage = "en"; // Active interface language. English is the default.
  // Preference ro zودtar az API call-ha load mikonim ta matn English flash nazanad.
  // Read the saved language before the first paint, so the English text does not flash.
  try {
    currentLanguage = localStorage.getItem("legacy-language") || "en";
  } catch (_) {}
  if (!languageNames[currentLanguage]) currentLanguage = "en"; // Unknown language: use English.
  document.documentElement.lang = currentLanguage; // Tell the browser the page language.
  // Right-to-left direction for Persian and Arabic. Left-to-right for other languages.
  document.documentElement.dir = ["fa", "ar"].includes(currentLanguage)
    ? "rtl"
    : "ltr";
  if (document.body)
    document.body.classList.toggle(
      "legacy-rtl",
      ["fa", "ar"].includes(currentLanguage),
    );
  const originalTitle = document.title; // Keep the English title to translate it later.

// این تابع متن‌های صفحه را با زبان انتخاب‌شده ترجمه می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

  // Extra dictionary for UI messages that page scripts build at run time.
  // Column order: fa, ar, es, de, nl, fr, pl, it.
  const extraTranslations = {
    "Manage your assets and the inheritance conditions you have defined.": [
      "دارایی‌های خود و شرایط ارثی را که تعیین کرده‌اید مدیریت کنید.",
      "أدر أصولك وشروط الإرث التي حددتها.",
      "Gestiona tus activos y las condiciones de herencia que has definido.",
      "Verwalten Sie Ihre Vermögenswerte und die von Ihnen festgelegten Erbbedingungen.",
      "Beheer uw activa en de erfenisvoorwaarden die u hebt ingesteld.",
      "Gérez vos actifs et les conditions de succession que vous avez définies.",
      "Zarządzaj swoimi aktywami i zdefiniowanymi przez siebie warunkami dziedziczenia.",
      "Gestisci i tuoi beni e le condizioni di eredità che hai definito.",
    ],
    "Assets owned by you": [
      "دارایی‌های متعلق به شما",
      "الأصول المملوكة لك",
      "Activos de su propiedad",
      "Vermögenswerte in Ihrem Besitz",
      "Activa in uw bezit",
      "Actifs que vous possédez",
      "Aktywa będące Twoją własnością",
      "Beni di tua proprietà",
    ],
    "Requests concerning your assets": [
      "درخواست‌های مربوط به دارایی‌های شما",
      "الطلبات المتعلقة بأصولك",
      "Solicitudes relacionadas con sus activos",
      "Anfragen zu Ihren Vermögenswerten",
      "Aanvragen over uw activa",
      "Demandes concernant vos actifs",
      "Wnioski dotyczące Twoich aktywów",
      "Richieste relative ai tuoi beni",
    ],
    "Estimated asset value": [
      "ارزش تخمینی دارایی",
      "القيمة التقديرية للأصول",
      "Valor estimado de los activos",
      "Geschätzter Wert der Vermögenswerte",
      "Geschatte waarde van activa",
      "Valeur estimée des actifs",
      "Szacunkowa wartość aktywów",
      "Valore stimato dei beni",
    ],
    "Combined value of your registered assets": [
      "ارزش مجموع دارایی‌های ثبت‌شده شما",
      "القيمة الإجمالية لأصولك المسجلة",
      "Valor combinado de sus activos registrados",
      "Gesamtwert Ihrer registrierten Vermögenswerte",
      "Gezamenlijke waarde van uw geregistreerde activa",
      "Valeur combinée de vos actifs enregistrés",
      "Łączna wartość Twoich zarejestrowanych aktywów",
      "Valore complessivo dei tuoi beni registrati",
    ],
    "Manage your inheritance plan": [
      "برنامه ارث خود را مدیریت کنید",
      "أدر خطة الإرث الخاصة بك",
      "Gestione su plan de herencia",
      "Verwalten Sie Ihren Nachlassplan",
      "Beheer uw erfenisplan",
      "Gérez votre plan de succession",
      "Zarządzaj swoim planem dziedziczenia",
      "Gestisci il tuo piano di eredità",
    ],
    "Register assets, assign beneficiaries, define transfer conditions, and review requests before any transfer is executed.": [
      "دارایی‌ها را ثبت کنید، وارثان را تعیین کنید، شرایط انتقال را مشخص کنید و پیش از اجرای هر انتقال، درخواست‌ها را بررسی کنید.",
      "سجّل الأصول وحدد المستفيدين وعرّف شروط النقل وراجع الطلبات قبل تنفيذ أي نقل.",
      "Registre activos, asigne beneficiarios, defina condiciones de transferencia y revise solicitudes antes de ejecutar cualquier transferencia.",
      "Registrieren Sie Vermögenswerte, weisen Sie Begünstigte zu, legen Sie Übertragungsbedingungen fest und prüfen Sie Anträge, bevor eine Übertragung ausgeführt wird.",
      "Registreer activa, wijs begunstigden toe, stel overdrachtsvoorwaarden in en controleer aanvragen voordat een overdracht wordt uitgevoerd.",
      "Enregistrez des actifs, désignez des bénéficiaires, définissez les conditions de transfert et examinez les demandes avant toute exécution.",
      "Zarejestruj aktywa, przypisz beneficjentów, określ warunki przeniesienia i sprawdzaj wnioski przed wykonaniem jakiegokolwiek przeniesienia.",
      "Registra beni, assegna beneficiari, definisci le condizioni di trasferimento e esamina le richieste prima di qualsiasi trasferimento.",
    ],
    "Review the assets assigned to you and follow your inheritance requests.": [
      "دارایی‌های تخصیص‌یافته به خود را بررسی کنید و درخواست‌های ارث خود را پیگیری کنید.",
      "راجع الأصول المخصصة لك وتابع طلبات الإرث الخاصة بك.",
      "Revise los activos asignados a usted y siga sus solicitudes de herencia.",
      "Prüfen Sie die Ihnen zugewiesenen Vermögenswerte und verfolgen Sie Ihre Erbanträge.",
      "Bekijk de aan u toegewezen activa en volg uw erfenisaanvragen.",
      "Consultez les actifs qui vous sont attribués et suivez vos demandes de succession.",
      "Przeglądaj przypisane Ci aktywa i śledź swoje wnioski o dziedziczenie.",
      "Esamina i beni assegnati a te e segui le tue richieste di eredità.",
    ],
    "Assigned assets": [
      "دارایی‌های تخصیص‌یافته",
      "الأصول المخصصة",
      "Activos asignados",
      "Zugewiesene Vermögenswerte",
      "Toegewezen activa",
      "Actifs attribués",
      "Przypisane aktywa",
      "Beni assegnati",
    ],
    "Assets linked to your beneficiary account": [
      "دارایی‌های مرتبط با حساب وارث شما",
      "الأصول المرتبطة بحساب المستفيد الخاص بك",
      "Activos vinculados a su cuenta de beneficiario",
      "Mit Ihrem Begünstigtenkonto verknüpfte Vermögenswerte",
      "Activa gekoppeld aan uw begunstigdenaccount",
      "Actifs liés à votre compte de bénéficiaire",
      "Aktywa powiązane z Twoim kontem beneficjenta",
      "Beni collegati al tuo account beneficiario",
    ],
    "Your requests": [
      "درخواست‌های شما",
      "طلباتك",
      "Sus solicitudes",
      "Ihre Anfragen",
      "Uw aanvragen",
      "Vos demandes",
      "Twoje wnioski",
      "Le tue richieste",
    ],
    "Requests submitted by your account": [
      "درخواست‌های ثبت‌شده از حساب شما",
      "الطلبات المقدمة من حسابك",
      "Solicitudes enviadas desde su cuenta",
      "Von Ihrem Konto eingereichte Anfragen",
      "Aanvragen ingediend via uw account",
      "Demandes envoyées depuis votre compte",
      "Wnioski złożone z Twojego konta",
      "Richieste inviate dal tuo account",
    ],
    "Requests submitted by you": [
      "درخواست‌های ثبت‌شده توسط شما",
      "الطلبات المقدمة منك",
      "Solicitudes enviadas por usted",
      "Von Ihnen eingereichte Anfragen",
      "Door u ingediende aanvragen",
      "Demandes soumises par vous",
      "Wnioski złożone przez Ciebie",
      "Richieste inviate da te",
    ],
    "Assigned share value": [
      "ارزش سهم تخصیص‌یافته",
      "قيمة الحصة المخصصة",
      "Valor de la participación asignada",
      "Wert des zugewiesenen Anteils",
      "Waarde van toegewezen aandeel",
      "Valeur de la part attribuée",
      "Wartość przypisanego udziału",
      "Valore della quota assegnata",
    ],
    "Estimated value of your assigned shares": [
      "ارزش تخمینی سهم‌های تخصیص‌یافته به شما",
      "القيمة التقديرية لحصصك المخصصة",
      "Valor estimado de sus participaciones asignadas",
      "Geschätzter Wert Ihrer zugewiesenen Anteile",
      "Geschatte waarde van uw toegewezen aandelen",
      "Valeur estimée de vos parts attribuées",
      "Szacunkowa wartość Twoich przypisanych udziałów",
      "Valore stimato delle quote assegnate",
    ],
    "Your beneficiary workspace": [
      "فضای کاری وارث شما",
      "مساحة عمل المستفيد الخاصة بك",
      "Su espacio de trabajo de beneficiario",
      "Ihr Begünstigten-Arbeitsbereich",
      "Uw begunstigdenwerkruimte",
      "Votre espace de travail bénéficiaire",
      "Twoja przestrzeń beneficjenta",
      "Il tuo spazio di lavoro beneficiario",
    ],
    "Review the transfer conditions set by the owner, submit eligible requests, and provide any required independent approval. You cannot manage the owner's assets or change beneficiary shares.": [
      "شرایط انتقال تعیین‌شده توسط مالک را بررسی کنید، درخواست‌های واجد شرایط را ثبت کنید و هر تأیید مستقل لازم را ارائه دهید. شما نمی‌توانید دارایی‌های مالک را مدیریت کنید یا سهم وارثان را تغییر دهید.",
      "راجع شروط النقل التي حددها المالك وقدم الطلبات المؤهلة وقدّم أي موافقة مستقلة مطلوبة. لا يمكنك إدارة أصول المالك أو تغيير حصص المستفيدين.",
      "Revise las condiciones de transferencia establecidas por el propietario, envíe solicitudes elegibles y proporcione cualquier aprobación independiente requerida. No puede gestionar los activos del propietario ni cambiar las participaciones de los beneficiarios.",
      "Prüfen Sie die vom Eigentümer festgelegten Übertragungsbedingungen, stellen Sie berechtigte Anträge und geben Sie erforderliche unabhängige Zustimmungen. Sie können die Vermögenswerte des Eigentümers nicht verwalten oder Begünstigtenanteile ändern.",
      "Controleer de overdrachtsvoorwaarden van de eigenaar, dien in aanmerking komende aanvragen in en geef eventueel vereiste onafhankelijke goedkeuring. U kunt de activa van de eigenaar niet beheren of begunstigdelen niet wijzigen.",
      "Consultez les conditions de transfert définies par le propriétaire, soumettez des demandes éligibles et fournissez toute approbation indépendante requise. Vous ne pouvez pas gérer les actifs du propriétaire ni modifier les parts des bénéficiaires.",
      "Sprawdź warunki przeniesienia ustalone przez właściciela, składaj kwalifikujące się wnioski i udzielaj wszelkich wymaganych niezależnych zgód. Nie możesz zarządzać aktywami właściciela ani zmieniać udziałów beneficjentów.",
      "Esamina le condizioni di trasferimento stabilite dal proprietario, invia richieste idonee e fornisci eventuali approvazioni indipendenti richieste. Non puoi gestire i beni del proprietario né modificare le quote dei beneficiari.",
    ],
    "Review assigned transfer requests and verify the required documents.": [
      "درخواست‌های انتقال تخصیص‌یافته را بررسی کنید و مدارک الزامی را تأیید کنید.",
      "راجع طلبات النقل المخصصة لك وتحقق من المستندات المطلوبة.",
      "Revise las solicitudes de transferencia asignadas y verifique los documentos requeridos.",
      "Prüfen Sie zugewiesene Übertragungsanträge und verifizieren Sie die erforderlichen Dokumente.",
      "Controleer toegewezen overdrachtsaanvragen en verifieer de vereiste documenten.",
      "Examinez les demandes de transfert attribuées et vérifiez les documents requis.",
      "Sprawdź przypisane wnioski o przeniesienie i zweryfikuj wymagane dokumenty.",
      "Esamina le richieste di trasferimento assegnate e verifica i documenti richiesti.",
    ],
    "Assets for which an owner assigned you": [
      "دارایی‌هایی که مالک آن‌ها را به شما تخصیص داده است",
      "الأصول التي عيّنك المالك عليها",
      "Activos para los que un propietario lo asignó",
      "Vermögenswerte, für die Sie ein Eigentümer zugewiesen hat",
      "Activa waarvoor een eigenaar u heeft toegewezen",
      "Actifs pour lesquels un propriétaire vous a désigné",
      "Aktywa, do których właściciel Cię przypisał",
      "Beni per cui un proprietario ti ha assegnato",
    ],
    "Assigned requests": [
      "درخواست‌های تخصیص‌یافته",
      "الطلبات المخصصة",
      "Solicitudes asignadas",
      "Zugewiesene Anfragen",
      "Toegewezen aanvragen",
      "Demandes attribuées",
      "Przypisane wnioski",
      "Richieste assegnate",
    ],
    "Requests connected to your assigned assets": [
      "درخواست‌های مرتبط با دارایی‌های تخصیص‌یافته به شما",
      "الطلبات المرتبطة بأصولك المخصصة",
      "Solicitudes vinculadas a sus activos asignados",
      "Anfragen zu Ihren zugewiesenen Vermögenswerten",
      "Aanvragen gekoppeld aan uw toegewezen activa",
      "Demandes liées à vos actifs attribués",
      "Wnioski powiązane z Twoimi przypisanymi aktywami",
      "Richieste collegate ai tuoi beni assegnati",
    ],
    "Requests to review": [
      "درخواست‌های نیازمند بررسی",
      "الطلبات التي يجب مراجعتها",
      "Solicitudes por revisar",
      "Zu prüfende Anfragen",
      "Aanvragen om te beoordelen",
      "Demandes à examiner",
      "Wnioski do sprawdzenia",
      "Richieste da esaminare",
    ],
    "Requests within your assigned cases": [
      "درخواست‌های پرونده‌های تخصیص‌یافته به شما",
      "الطلبات ضمن القضايا المخصصة لك",
      "Solicitudes dentro de sus casos asignados",
      "Anfragen in Ihren zugewiesenen Fällen",
      "Aanvragen binnen uw toegewezen dossiers",
      "Demandes relevant de vos dossiers attribués",
      "Wnioski w ramach Twoich przypisanych spraw",
      "Richieste nell'ambito dei tuoi casi assegnati",
    ],
    "Not available in the lawyer workspace": [
      "در فضای کاری وکیل در دسترس نیست",
      "غير متاح في مساحة عمل المحامي",
      "No disponible en el espacio de trabajo del abogado",
      "Im Arbeitsbereich des Anwalts nicht verfügbar",
      "Niet beschikbaar in de werkruimte van de advocaat",
      "Non disponible dans l'espace de travail de l'avocat",
      "Niedostępne w przestrzeni pracy prawnika",
      "Non disponibile nello spazio di lavoro dell'avvocato",
    ],
    "Your legal review workspace": [
      "فضای کاری بررسی حقوقی شما",
      "مساحة عمل المراجعة القانونية الخاصة بك",
      "Su espacio de trabajo de revisión legal",
      "Ihr Arbeitsbereich für die rechtliche Prüfung",
      "Uw werkruimte voor juridische beoordeling",
      "Votre espace de travail de vérification juridique",
      "Twoja przestrzeń przeglądu prawnego",
      "Il tuo spazio di lavoro per la revisione legale",
    ],
    "Review requests and documents only for assets assigned to you. Verify required evidence and record your decision independently.": [
      "درخواست‌ها و اسناد را فقط برای دارایی‌های تخصیص‌یافته به خود بررسی کنید. شواهد الزامی را تأیید کنید و تصمیم خود را به‌طور مستقل ثبت کنید.",
      "راجع الطلبات والمستندات فقط للأصول المخصصة لك. تحقق من الأدلة المطلوبة وسجّل قرارك بشكل مستقل.",
      "Revise solicitudes y documentos solo para los activos asignados a usted. Verifique las pruebas requeridas y registre su decisión de forma independiente.",
      "Prüfen Sie Anfragen und Dokumente nur für die Ihnen zugewiesenen Vermögenswerte. Verifizieren Sie erforderliche Nachweise und dokumentieren Sie Ihre Entscheidung unabhängig.",
      "Controleer aanvragen en documenten alleen voor de aan u toegewezen activa. Verifieer vereist bewijs en leg uw beslissing onafhankelijk vast.",
      "Examinez les demandes et documents uniquement pour les actifs qui vous sont attribués. Vérifiez les preuves requises et consignez votre décision de manière indépendante.",
      "Sprawdzaj wnioski i dokumenty tylko dla aktywów Ci przypisanych. Zweryfikuj wymagane dowody i zapisz swoją decyzję niezależnie.",
      "Esamina richieste e documenti solo per i beni assegnati a te. Verifica le prove richieste e registra la tua decisione in modo indipendente.",
    ],
    "Your account details could not be verified. Please sign in again.": [
      "جزئیات حساب شما تأیید نشد. لطفاً دوباره وارد شوید.",
      "لم يتم التحقق من تفاصيل حسابك. يرجى تسجيل الدخول مرة أخرى.",
      "No se pudieron verificar los datos de su cuenta. Inicie sesión de nuevo.",
      "Ihre Kontodaten konnten nicht überprüft werden. Bitte melden Sie sich erneut an.",
      "Uw accountgegevens konden niet worden geverifieerd. Meld u opnieuw aan.",
      "Les informations de votre compte n'ont pas pu être vérifiées. Veuillez vous reconnecter.",
      "Nie udało się zweryfikować danych Twojego konta. Zaloguj się ponownie.",
      "Non è stato possibile verificare i dettagli del tuo account. Accedi di nuovo.",
    ],
    "Could not load your dashboard.": [
      "بارگذاری داشبورد شما ممکن نبود.",
      "تعذر تحميل لوحة التحكم الخاصة بك.",
      "No se pudo cargar su panel.",
      "Ihr Dashboard konnte nicht geladen werden.",
      "Uw dashboard kon niet worden geladen.",
      "Impossible de charger votre tableau de bord.",
      "Nie udało się wczytać Twojego pulpitu.",
      "Impossibile caricare la tua dashboard.",
    ],
    "Review the assets assigned to you and the estimated value of your allocated share in each one.": [
      "دارایی‌های تخصیص‌یافته به خود و ارزش تخمینی سهم تخصیص‌یافته در هر یک را بررسی کنید.",
      "راجع الأصول المخصصة لك والقيمة التقديرية لحصتك في كل منها.",
      "Revise los activos asignados a usted y el valor estimado de su participación asignada en cada uno.",
      "Prüfen Sie die Ihnen zugewiesenen Vermögenswerte und den geschätzten Wert Ihres Anteils an jedem davon.",
      "Bekijk de aan u toegewezen activa en de geschatte waarde van uw toegewezen aandeel in elk daarvan.",
      "Consultez les actifs qui vous sont attribués et la valeur estimée de votre part dans chacun d'eux.",
      "Przeglądaj przypisane Ci aktywa i szacunkową wartość Twojego udziału w każdym z nich.",
      "Esamina i beni assegnati a te e il valore stimato della tua quota assegnata in ciascuno.",
    ],
    "Your Share Value": [
      "ارزش سهم شما",
      "قيمة حصتك",
      "Valor de su participación",
      "Wert Ihres Anteils",
      "Waarde van uw aandeel",
      "Valeur de votre part",
      "Wartość Twojego udziału",
      "Valore della tua quota",
    ],
    "These are the assets whose owners have assigned you as their lawyer. You can review related beneficiaries, transfer conditions, requests and authorized documents.": [
      "این‌ها دارایی‌هایی هستند که مالکان آن‌ها شما را به‌عنوان وکیل خود تخصیص داده‌اند. می‌توانید وارثان مرتبط، شرایط انتقال، درخواست‌ها و اسناد مجاز را بررسی کنید.",
      "هذه هي الأصول التي عيّنك مالكوها كمحامٍ لهم. يمكنك مراجعة المستفيدين المرتبطين وشروط النقل والطلبات والمستندات المصرح بها.",
      "Estos son los activos cuyos propietarios lo han asignado como su abogado. Puede revisar los beneficiarios relacionados, las condiciones de transferencia, las solicitudes y los documentos autorizados.",
      "Dies sind die Vermögenswerte, deren Eigentümer Sie als ihren Anwalt bestellt haben. Sie können zugehörige Begünstigte, Übertragungsbedingungen, Anfragen und autorisierte Dokumente prüfen.",
      "Dit zijn de activa waarvan de eigenaren u als hun advocaat hebben aangesteld. U kunt gerelateerde begunstigden, overdrachtsvoorwaarden, aanvragen en geautoriseerde documenten bekijken.",
      "Voici les actifs dont les propriétaires vous ont désigné comme leur avocat. Vous pouvez consulter les bénéficiaires associés, les conditions de transfert, les demandes et les documents autorisés.",
      "To aktywa, których właściciele wyznaczyli Cię na swojego prawnika. Możesz przeglądać powiązanych beneficjentów, warunki przeniesienia, wnioski i autoryzowane dokumenty.",
      "Questi sono i beni i cui proprietari ti hanno assegnato come loro avvocato. Puoi esaminare i beneficiari collegati, le condizioni di trasferimento, le richieste e i documenti autorizzati.",
    ],
    "Asset registered successfully.": [
      "دارایی با موفقیت ثبت شد.",
      "تم تسجيل الأصل بنجاح.",
      "Activo registrado correctamente.",
      "Vermögenswert erfolgreich registriert.",
      "Actief succesvol geregistreerd.",
      "Actif enregistré avec succès.",
      "Aktywo zostało pomyślnie zarejestrowane.",
      "Bene registrato correttamente.",
    ],
    "You need at least one asset and one beneficiary before making an assignment.": [
      "برای انجام تخصیص، حداقل به یک دارایی و یک وارث نیاز دارید.",
      "تحتاج إلى أصل واحد ومستفيد واحد على الأقل قبل إجراء التخصيص.",
      "Necesita al menos un activo y un beneficiario antes de hacer una asignación.",
      "Sie benötigen mindestens einen Vermögenswert und einen Begünstigten, bevor Sie eine Zuweisung vornehmen können.",
      "U hebt minstens één actief en één begunstigde nodig voordat u een toewijzing kunt doen.",
      "Vous avez besoin d'au moins un actif et d'un bénéficiaire avant d'effectuer une attribution.",
      "Potrzebujesz co najmniej jednego aktywa i jednego beneficjenta, zanim dokonasz przypisania.",
      "Hai bisogno di almeno un bene e un beneficiario prima di effettuare un'assegnazione.",
    ],
    "Share percentage for {{name}}": [
      "درصد سهم برای {{name}}",
      "نسبة الحصة لـ {{name}}",
      "Porcentaje de participación de {{name}}",
      "Anteilsprozentsatz für {{name}}",
      "Aandeelpercentage voor {{name}}",
      "Pourcentage de part de {{name}}",
      "Procent udziału dla {{name}}",
      "Percentuale di quota per {{name}}",
    ],
    "Could not identify the logged-in user.": [
      "شناسایی کاربر واردشده ممکن نبود.",
      "تعذر التعرف على المستخدم المسجل.",
      "No se pudo identificar al usuario conectado.",
      "Der angemeldete Benutzer konnte nicht identifiziert werden.",
      "De ingelogde gebruiker kon niet worden geïdentificeerd.",
      "Impossible d'identifier l'utilisateur connecté.",
      "Nie udało się zidentyfikować zalogowanego użytkownika.",
      "Impossibile identificare l'utente connesso.",
    ],
    "Something went wrong.": [
      "مشکلی پیش آمد.",
      "حدث خطأ ما.",
      "Algo salió mal.",
      "Etwas ist schiefgelaufen.",
      "Er is iets misgegaan.",
      "Une erreur s'est produite.",
      "Coś poszło nie tak.",
      "Qualcosa è andato storto.",
    ],
    "Save": [
      "ذخیره",
      "حفظ",
      "Guardar",
      "Speichern",
      "Opslaan",
      "Enregistrer",
      "Zapisz",
      "Salva",
    ],
    "Could not connect to the server.": [
      "اتصال به سرور ممکن نبود.",
      "تعذر الاتصال بالخادم.",
      "No se pudo conectar con el servidor.",
      "Verbindung zum Server nicht möglich.",
      "Kan geen verbinding maken met de server.",
      "Impossible de se connecter au serveur.",
      "Nie można połączyć się z serwerem.",
      "Impossibile connettersi al server.",
    ],
    "Could not create beneficiary.": [
      "ایجاد وارث ممکن نبود.",
      "تعذر إنشاء المستفيد.",
      "No se pudo crear el beneficiario.",
      "Begünstigter konnte nicht erstellt werden.",
      "Kan begunstigde niet aanmaken.",
      "Impossible de créer le bénéficiaire.",
      "Nie udało się utworzyć beneficjenta.",
      "Impossibile creare il beneficiario.",
    ],
    "Could not reissue invitation.": [
      "صدور دوباره دعوت‌نامه ممکن نبود.",
      "تعذر إعادة إصدار الدعوة.",
      "No se pudo reemitir la invitación.",
      "Einladung konnte nicht neu ausgestellt werden.",
      "Kan uitnodiging niet opnieuw uitgeven.",
      "Impossible de réémettre l'invitation.",
      "Nie udało się ponownie wydać zaproszenia.",
      "Impossibile emettere di nuovo l'invito.",
    ],
    "Beneficiaries must attach an actual file to a request.": [
      "وارثان باید برای درخواست، یک فایل واقعی پیوست کنند.",
      "يجب على المستفيدين إرفاق ملف فعلي بالطلب.",
      "Los beneficiarios deben adjuntar un archivo real a una solicitud.",
      "Begünstigte müssen einer Anfrage eine tatsächliche Datei beifügen.",
      "Begunstigden moeten een echt bestand aan een aanvraag toevoegen.",
      "Les bénéficiaires doivent joindre un fichier réel à une demande.",
      "Beneficjenci muszą dołączyć rzeczywisty plik do wniosku.",
      "I beneficiari devono allegare un file reale a una richiesta.",
    ],
    "The file exceeds the 5 MB limit.": [
      "حجم فایل از محدودیت ۵ مگابایت بیشتر است.",
      "يتجاوز حجم الملف حد 5 ميغابايت.",
      "El archivo supera el límite de 5 MB.",
      "Die Datei überschreitet das Limit von 5 MB.",
      "Het bestand overschrijdt de limiet van 5 MB.",
      "Le fichier dépasse la limite de 5 Mo.",
      "Plik przekracza limit 5 MB.",
      "Il file supera il limite di 5 MB.",
    ],
    "No details": [
      "بدون جزئیات",
      "لا توجد تفاصيل",
      "Sin detalles",
      "Keine Details",
      "Geen details",
      "Aucun détail",
      "Brak szczegółów",
      "Nessun dettaglio",
    ],
    "Your message must be between 10 and 1000 characters.": [
      "پیام شما باید بین ۱۰ تا ۱۰۰۰ نویسه باشد.",
      "يجب أن تكون رسالتك بين 10 و1000 حرف.",
      "Su mensaje debe tener entre 10 y 1000 caracteres.",
      "Ihre Nachricht muss zwischen 10 und 1000 Zeichen lang sein.",
      "Uw bericht moet tussen 10 en 1000 tekens lang zijn.",
      "Votre message doit contenir entre 10 et 1000 caractères.",
      "Twoja wiadomość musi mieć od 10 do 1000 znaków.",
      "Il tuo messaggio deve contenere tra 10 e 1000 caratteri.",
    ],
    "Certificate: {{number}}": [
      "گواهی: {{number}}",
      "الشهادة: {{number}}",
      "Certificado: {{number}}",
      "Zertifikat: {{number}}",
      "Certificaat: {{number}}",
      "Certificat : {{number}}",
      "Certyfikat: {{number}}",
      "Certificato: {{number}}",
    ],
    "Asset #{{id}}": [
      "دارایی شماره {{id}}",
      "الأصل رقم {{id}}",
      "Activo n.º {{id}}",
      "Vermögenswert Nr. {{id}}",
      "Actief nr. {{id}}",
      "Actif n° {{id}}",
      "Aktywo nr {{id}}",
      "Bene n. {{id}}",
    ],
    "Unavailable": [
      "در دسترس نیست",
      "غير متاح",
      "No disponible",
      "Nicht verfügbar",
      "Niet beschikbaar",
      "Indisponible",
      "Niedostępne",
      "Non disponibile",
    ],
    "Could not load overview.": [
      "بارگذاری نمای کلی ممکن نبود.",
      "تعذر تحميل النظرة العامة.",
      "No se pudo cargar la vista general.",
      "Übersicht konnte nicht geladen werden.",
      "Kan overzicht niet laden.",
      "Impossible de charger la vue d'ensemble.",
      "Nie udało się wczytać przeglądu.",
      "Impossibile caricare la panoramica.",
    ],
    "No assets registered.": [
      "هیچ دارایی ثبت نشده است.",
      "لا توجد أصول مسجلة.",
      "No hay activos registrados.",
      "Keine Vermögenswerte registriert.",
      "Geen activa geregistreerd.",
      "Aucun actif enregistré.",
      "Brak zarejestrowanych aktywów.",
      "Nessun bene registrato.",
    ],
    "No activity recorded.": [
      "هیچ فعالیتی ثبت نشده است.",
      "لم يُسجّل أي نشاط.",
      "No hay actividad registrada.",
      "Keine Aktivität aufgezeichnet.",
      "Geen activiteit vastgelegd.",
      "Aucune activité enregistrée.",
      "Nie zarejestrowano żadnej aktywności.",
      "Nessuna attività registrata.",
    ],
    "Not verified": [
      "تأیید نشده",
      "غير موثّق",
      "No verificado",
      "Nicht verifiziert",
      "Niet geverifieerd",
      "Non vérifié",
      "Niezweryfikowane",
      "Non verificato",
    ],
    "System overview updated. Administrator access is read-only for assets and transfers.": [
      "نمای کلی سامانه به‌روزرسانی شد. دسترسی مدیر برای دارایی‌ها و انتقال‌ها فقط‌خواندنی است.",
      "تم تحديث النظرة العامة للنظام. وصول المسؤول إلى الأصول والتحويلات للقراءة فقط.",
      "Vista general del sistema actualizada. El acceso del administrador es de solo lectura para activos y transferencias.",
      "Systemübersicht aktualisiert. Der Administratorzugriff ist für Vermögenswerte und Übertragungen schreibgeschützt.",
      "Systeemoverzicht bijgewerkt. De toegang van de beheerder is alleen-lezen voor activa en overdrachten.",
      "Vue d'ensemble du système mise à jour. L'accès administrateur est en lecture seule pour les actifs et les transferts.",
      "Przegląd systemu zaktualizowany. Dostęp administratora jest tylko do odczytu dla aktywów i przeniesień.",
      "Panoramica di sistema aggiornata. L'accesso dell'amministratore è di sola lettura per beni e trasferimenti.",
    ],
    "{{count}}/2 available": [
      "{{count}} از ۲ موجود است",
      "{{count}} من 2 متاحة",
      "{{count}} de 2 disponibles",
      "{{count}} von 2 verfügbar",
      "{{count}} van 2 beschikbaar",
      "{{count}} sur 2 disponibles",
      "Dostępne: {{count}} z 2",
      "{{count}} su 2 disponibili",
    ],
    "ok": [
      "سالم",
      "سليم",
      "Correcto",
      "OK",
      "OK",
      "OK",
      "OK",
      "OK",
    ],
    "Checked {{date}}": [
      "بررسی‌شده در {{date}}",
      "تم الفحص في {{date}}",
      "Comprobado {{date}}",
      "Geprüft am {{date}}",
      "Gecontroleerd op {{date}}",
      "Vérifié le {{date}}",
      "Sprawdzono {{date}}",
      "Verificato il {{date}}",
    ],
    "Creating lawyer invitation...": [
      "در حال ایجاد دعوت‌نامه وکیل...",
      "جارٍ إنشاء دعوة المحامي...",
      "Creando invitación de abogado...",
      "Anwaltseinladung wird erstellt...",
      "Uitnodiging voor advocaat wordt aangemaakt...",
      "Création de l'invitation de l'avocat...",
      "Tworzenie zaproszenia dla prawnika...",
      "Creazione dell'invito per l'avvocato...",
    ],
    "Could not save transfer conditions.": [
      "ذخیره شرایط انتقال ممکن نبود.",
      "تعذر حفظ شروط النقل.",
      "No se pudieron guardar las condiciones de transferencia.",
      "Übertragungsbedingungen konnten nicht gespeichert werden.",
      "Kan overdrachtsvoorwaarden niet opslaan.",
      "Impossible d'enregistrer les conditions de transfert.",
      "Nie udało się zapisać warunków przeniesienia.",
      "Impossibile salvare le condizioni di trasferimento.",
    ],
  };
  const extraIndex = { fa: 0, ar: 1, es: 2, de: 3, nl: 4, fr: 5, pl: 6, it: 7 };

  // translate: return the text in the wanted language, or the English text when no translation exists.
  function translate(source, language) {
    if (language === "en") return source; // English needs no work.
    // Normalize HTML indentation/newlines so multi-line text nodes still match dictionary entries.
    const key = source.trim().replace(/\s+/g, " "); // Dictionary key: trimmed text, single spaces.
    const index = { de: 0, nl: 1, fr: 2, pl: 3, it: 4 }[language]; // Position in the five-language entries.
    const oldIndex = { fa: 0, ar: 1, es: 2 }[language]; // Position in the first three-language entries.
    const localized = localizedPhrases[key] || additionalTranslations[key]; // First dictionary to check.
    const legacy = legacyThreePhrases[key]; // Second dictionary to check.
    const extra = extraTranslations[key]; // Extra run-time UI messages.
    if (extra && extra[extraIndex[language]]) {
      return (
        (source.match(/^\s*/)?.[0] || "") +
        extra[extraIndex[language]] +
        (source.match(/\s*$/)?.[0] || "")
      );
    }
    // Five-language list: keep spaces at the start and end of the source text.
    if (index !== undefined && localized && localized[index]) {
      return (
        (source.match(/^\s*/)?.[0] || "") +
        localized[index] +
        (source.match(/\s*$/)?.[0] || "")
      );
    }
    // Three-language list: same idea with the old index.
    if (oldIndex !== undefined && legacy && legacy[oldIndex]) {
      return (
        (source.match(/^\s*/)?.[0] || "") +
        legacy[oldIndex] +
        (source.match(/\s*$/)?.[0] || "")
      );
    }
    const entry = translations[key]; // Last dictionary to check.
    if (!entry) return source; // Not in any dictionary: keep the English text.
    const translated = entry[oldIndex];
    if (!translated) return source; // No text for this language: keep English.
    const leading = source.match(/^\s*/)?.[0] || ""; // Spaces before the text.
    const trailing = source.match(/\s*$/)?.[0] || ""; // Spaces after the text.
    return leading + translated + trailing;
  }

// این تابع متن داخل گره‌های صفحه را ترجمه می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

  // translateTextNode: translate one text node and remember its English original.
  function translateTextNode(node, language) {
    let state = textState.get(node); // Saved original text of this node, if it was seen before.
    if (!state) {
      // First time this text node is translated: remember the original text.
      state = { original: node.nodeValue, lastTranslated: null };
      textState.set(node, state);
    } else if (
      state.lastTranslated !== null &&
      node.nodeValue !== state.lastTranslated
    ) {
      // The page script changed the text. Use the new text as the new original.
      state.original = node.nodeValue;
    }
    const next = translate(state.original, language); // Text for the selected language.
    state.lastTranslated = next;
    if (node.nodeValue !== next) node.nodeValue = next; // Update the page only when needed.
  }

// این تابع ویژگی‌های قابل مشاهده عناصر را ترجمه می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

  // translateAttribute: translate visible attributes such as placeholder, title, aria-label and alt.
  function translateAttribute(element, name, language) {
    let state = attrState.get(element); // Saved original values for this element.
    if (!state) {
      // First time this element is seen: make an empty record with no prototype keys.
      state = Object.create(null);
      attrState.set(element, state);
    }
    const current = element.getAttribute(name); // Current attribute text, or null when missing.
    if (current === null) return;
    // Remember the original text of this attribute the first time.
    if (!(name in state))
      state[name] = { original: current, lastTranslated: null };
    const item = state[name];
    // A page script changed this attribute: use the new text as the new original.
    if (item.lastTranslated !== null && current !== item.lastTranslated)
      item.original = current;
    const next = translate(item.original, language); // Text for the selected language.
    item.lastTranslated = next;
    if (current !== next) element.setAttribute(name, next); // Update only when needed.
  }

// این تابع عناصر صفحه را برای ترجمه بررسی می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

  // translateTree: run translateTextNode and translateAttribute on one part of the page.
  function translateTree(root, language) {
    if (!root) return;
    // Walk every text node inside root.
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      // Skip text inside the language dropdown, scripts and styles.
      if (
        node.parentElement?.closest(
          ".legacy-navbar select, script, style, noscript",
        )
      )
        continue;
      translateTextNode(node, language);
    }
    // Collect root itself and all elements below it.
    const elements =
      root.nodeType === Node.ELEMENT_NODE
        ? [root, ...root.querySelectorAll("*")]
        : [...root.querySelectorAll("*")];
    for (const element of elements) {
      // Translate the visible attribute texts of each element.
      for (const attr of ["placeholder", "title", "aria-label", "alt"])
        translateAttribute(element, attr, language);
      // Submit and button inputs show their text in the value attribute.
      if (element.matches('input[type="submit"], input[type="button"]'))
        translateAttribute(element, "value", language);
    }
  }

// این تابع منوی پیمایش متناسب با نقش کاربر را می‌سازد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

  // buildNavigation: add the shared top bar (brand, menu links, language select, theme button, mobile menu button).
  function buildNavigation() {
    const file = location.pathname.split("/").pop() || "index.html"; // Current page file name.
    // Workspace pages have .dashboard-layout or .admin-layout.
    const isWorkspace = !!document.querySelector(
      ".dashboard-layout, .admin-layout",
    );
    const sourceNav = document.querySelector(".sidebar-nav"); // Original sidebar menu.
    const links = []; // New links for the shared top bar.

    if (isWorkspace && sourceNav) {
      // Workspace page: copy each sidebar link into the shared top bar.
      sourceNav.querySelectorAll("a").forEach((source) => {
        const link = document.createElement("a");
        link.className = "legacy-nav-link";
        link.href = source.getAttribute("href") || "#";
        const iconSource = source.querySelector("span"); // Icon element, when there is one.
        let label = source.textContent.trim();
        if (iconSource) {
          // Remove the icon text from the label and copy the icon node.
          label = label.replace(iconSource.textContent.trim(), "").trim();
          const icon = iconSource.cloneNode(true);
          icon.setAttribute("aria-hidden", "true");
          link.appendChild(icon);
        } else {
          // No icon element: take the first symbol when it is not a letter or digit.
          const symbol = [...label][0];
          if (symbol && !/[\p{L}\p{N}]/u.test(symbol)) {
            const icon = document.createElement("span");
            icon.setAttribute("aria-hidden", "true");
            icon.textContent = symbol;
            link.appendChild(icon);
            label = label.slice(symbol.length).trim();
          }
        }
        link.appendChild(document.createTextNode(label)); // Add the link text.
        if (source.classList.contains("active")) link.classList.add("active"); // Keep the active state.
        links.push(link);
      });
      // راهنمای مشترک مالک، وارث و وکیل به منوی فضای کاری اضافه می‌شود.
      // Admin pages get the admin guide link. Other workspaces get the user guide link.
      if (document.querySelector(".admin-layout")) {
        if (
          file !== "admin-guide.html" &&
          !links.some(
            (item) => item.getAttribute("href") === "admin-guide.html",
          )
        )
          links.push(makeLink("admin-guide.html", "Admin Guide"));
      } else if (file !== "guide.html") {
        links.push(makeLink("guide.html", "How to use LEGACY"));
      }
    } else if (file === "index.html" || file === "") {
      // Public home page links.
      [
        ["#about", "About Us"],
        ["#features", "Features"],
        ["login.html", "Login"],
        ["activate.html", "Activate Invitation"],
      ].forEach(([href, label]) => links.push(makeLink(href, label)));
    } else if (file === "login.html") {
      // Login page links.
      links.push(
        makeLink("index.html", "Home"),
        makeLink("activate.html", "Activate Invitation"),
      );
    } else if (file === "activate.html") {
      // Activation page links.
      links.push(
        makeLink("index.html", "Home"),
        makeLink("login.html", "Login"),
      );
    } else {
      // Any other page: home and login links.
      links.push(
        makeLink("index.html", "Home"),
        makeLink("login.html", "Login"),
      );
    }

    const header = document.createElement("header"); // The shared top bar.
    header.className = "legacy-navbar";
    // Brand link target: admin page, dashboard page, or home page.
    const brandTarget = document.querySelector(".admin-layout")
      ? "admin.html"
      : document.querySelector(".dashboard-layout")
        ? "dashboard.html"
        : "index.html";
    // Top bar markup: brand, mobile menu button, link list, language list and theme button.
    header.innerHTML = `
      <a class="legacy-brand" href="${brandTarget}" aria-label="LEGACY home">LEGACY<span>.</span></a>
      <button class="legacy-menu-toggle" type="button" aria-expanded="false" aria-label="Open navigation"><span></span><span></span><span></span></button>
      <nav class="legacy-nav-links" aria-label="Primary navigation"></nav>
      <div class="legacy-nav-tools">
        <label class="legacy-language-label" for="legacyLanguage">Language</label>
        <select id="legacyLanguage" class="legacy-language-select" aria-label="Language">
          <option value="en">EN · English</option>
          <option value="fa">فا · فارسی</option>
          <option value="ar">عر · العربية</option>
          <option value="es">ES · Español</option>
          <option value="de">DE · Deutsch</option>
          <option value="nl">NL · Nederlands</option>
          <option value="fr">FR · Français</option>
          <option value="pl">PL · Polski</option>
          <option value="it">IT · Italiano</option>
        </select>
        <button class="legacy-theme-toggle" type="button" aria-label="Switch to light theme" title="Switch theme">☼ <span>Light</span></button>
      </div>`;
    const nav = header.querySelector(".legacy-nav-links"); // Link container in the top bar.
    // Add each link and mark the current page as active.
    links.forEach((link) => {
      const href = link.getAttribute("href") || "";
      if (
        !link.classList.contains("active") &&
        href.split("#")[0] === file &&
        file
      )
        link.classList.add("active");
      nav.appendChild(link);
    });

    // Put the top bar at the top of the page.
    document.body.insertBefore(header, document.body.firstChild);
    // Mark the old page headers so the CSS can hide them.
    document
      .querySelectorAll(".sidebar, .mainheader, .auth-header")
      .forEach((element) => {
        element.classList.add("legacy-original-navigation");
      });

    // Mobile menu button: open or close the link list.
    const toggle = header.querySelector(".legacy-menu-toggle");
    toggle.addEventListener("click", () => {
      const open = header.classList.toggle("menu-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute(
        "aria-label",
        open ? "Close navigation" : "Open navigation",
      );
    });
    // Language dropdown: switch the language when the value changes.
    header
      .querySelector(".legacy-language-select")
      .addEventListener("change", (event) => setLanguage(event.target.value));
    initTheme(header.querySelector(".legacy-theme-toggle")); // Theme button.
  }

// این تابع لینک موردنظر را ایجاد می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

  // makeLink: create one navigation link element.
  function makeLink(href, label) {
    const link = document.createElement("a"); // New link element.
    link.className = "legacy-nav-link";
    link.href = href; // Link target.
    link.textContent = label; // Link text. It is translated later.
    // Mark the link as active when it points to the current page.
    if (href === location.pathname.split("/").pop())
      link.classList.add("active");
    return link;
  }

  // با تغییر زبان، انتخاب کاربر ذخیره می‌شود و متن‌های ثابت و پویا به‌روزرسانی می‌شوند.
// این تابع زبان انتخاب‌شده را اعمال می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
  // setLanguage: save the choice, set page language and direction (right-to-left for fa and ar), translate the page and share helper functions.
  function setLanguage(language) {
    if (!languageNames[language]) language = "en"; // Unknown language: use English.
    currentLanguage = language; // Save the active language in memory.
    try {
      localStorage.setItem("legacy-language", language); // Remember the choice for the next visit.
    } catch (_) {}
    document.documentElement.lang = language; // Page language for the browser.
    // Right-to-left for Persian and Arabic. Left-to-right for the other languages.
    document.documentElement.dir = ["fa", "ar"].includes(language)
      ? "rtl"
      : "ltr";
    document.body.classList.toggle(
      "legacy-rtl",
      ["fa", "ar"].includes(language),
    );
    const select = document.getElementById("legacyLanguage"); // Language dropdown.
    if (select) select.value = language; // Show the active language in the dropdown.
    translateTree(document.body, language); // Translate all visible texts.
    document.title = translate(originalTitle, language); // Translate the tab title.
    window.LEGACY_LANGUAGE = language; // Let other scripts read the language.
    // Public translate helper for text.
    // Helpers that other scripts use: LEGACY_TRANSLATE(text) and LEGACY_TRANSLATE_TEMPLATE(text, values) fill {{name}} slots.
    window.LEGACY_TRANSLATE = (source) =>
      translate(String(source), currentLanguage);
    // Public translate helper for texts with {{name}} values.
    window.LEGACY_TRANSLATE_TEMPLATE = (source, values = {}) =>
      Object.entries(values).reduce(
        (result, [key, value]) =>
          result.replaceAll(`{{${key}}}`, String(value)),
        translate(String(source), currentLanguage),
      );
  }

  // Theme preference is stored locally; dark remains the first-visit default.
// این تابع پوسته صفحه را راه‌اندازی می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
  // initTheme: read the saved theme (dark by default) and apply it.
  function initTheme(button) {
    let theme = "dark"; // Dark is the default for a first visit.
    try {
      theme = localStorage.getItem("legacy-theme") || "dark"; // Read the saved theme.
    } catch (_) {}
    applyTheme(theme, button); // Apply the saved theme.
    // Theme button click: switch between light and dark and save the choice.
    button.addEventListener("click", () => {
      theme =
        document.documentElement.dataset.theme === "light" ? "dark" : "light";
      applyTheme(theme, button);
      try {
        localStorage.setItem("legacy-theme", theme);
      } catch (_) {}
    });
  }

  // رنگ‌های پوسته روی تگ اصلی صفحه تنظیم می‌شوند تا ظاهر همه صفحه‌ها هماهنگ بماند.
// این تابع پوسته انتخاب‌شده را روی صفحه اعمال می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
  // applyTheme: set data-theme on <html> so the CSS light-theme rules start working.
  function applyTheme(theme, button) {
    const light = theme === "light"; // True for the light theme.
    // The CSS reads these values from the root element on every page.
    document.documentElement.dataset.theme = light ? "light" : "dark";
    document.documentElement.style.colorScheme = light ? "light" : "dark";
    // The button shows the theme that a click will switch to.
    button.innerHTML = light ? "☾ <span>Dark</span>" : "☼ <span>Light</span>";
    button.setAttribute(
      "aria-label",
      light ? "Switch to dark theme" : "Switch to light theme",
    );
    button.title = light ? "Switch to dark theme" : "Switch to light theme";
  }

// این تابع افکت‌های حرکتی صفحه را راه‌اندازی می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

  // initMotion: add the fade-in effect on scroll when the user does not prefer reduced motion.
  function initMotion() {
    // Cards and panels that get a small entrance animation when they enter the screen.
    const selectors =
      ".stat-card, .panel, .workspace-card, .feature-card, .profile-card, .request-panel, .transfer-card, .summary-card, .login-card, .auth-card, .role-card, .security-panel";
    const items = document.querySelectorAll(selectors);
    // No IntersectionObserver, or the user asked for less motion: show everything at once.
    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      items.forEach((item) =>
        item.classList.add("legacy-reveal", "is-visible"),
      );
      return;
    }
    // Observer: when an item enters the screen, make it visible and stop watching it.
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" },
    );
    // Start each item hidden and watch it.
    items.forEach((item, index) => {
      item.classList.add("legacy-reveal");
      item.style.setProperty(
        "--reveal-delay",
        `${Math.min(index % 4, 3) * 65}ms`, // Small delay: 0, 65, 130 or 195 ms.
      );
      observer.observe(item);
    });
  }

// این تابع بخش‌های لازم صفحه را راه‌اندازی می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

  // init: run when the page is ready. Add the stylesheet if missing, build the navigation, apply theme and saved language, and watch the page for new text to translate.
  function init() {
    // Make sure the shared stylesheet is on the page. Add it when the page did not include it.
    let stylesheet = document.querySelector(
      'link[href$="ui-enhancements.css"]',
    );
    if (!stylesheet) {
      stylesheet = document.createElement("link");
      stylesheet.rel = "stylesheet";
      stylesheet.href = "css/ui-enhancements.css";
      document.head.appendChild(stylesheet);
    }

    buildNavigation(); // Add the shared top bar.
    initMotion(); // Add the small entrance animation.

    // Read the saved language. Use English when nothing is saved.
    let saved = "en";
    try {
      saved = localStorage.getItem("legacy-language") || "en";
    } catch (_) {}
    setLanguage(saved); // Apply the saved language.

    // Watch the page for new or changed text, because scripts fill the page after load.
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === "characterData") {
          // Text inside an existing node changed.
          translateTextNode(mutation.target, currentLanguage);
        } else if (mutation.type === "attributes") {
          // A visible attribute changed.
          translateAttribute(
            mutation.target,
            mutation.attributeName,
            currentLanguage,
          );
        } else {
          // New nodes were added to the page.
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.TEXT_NODE)
              translateTextNode(node, currentLanguage);
            else if (node.nodeType === Node.ELEMENT_NODE)
              translateTree(node, currentLanguage);
          });
        }
      }
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["placeholder", "title", "aria-label", "alt", "value"],
    });

    // Public helpers for the other page scripts.
    window.legacySetLanguage = setLanguage;
    window.legacyTranslate = (text) => translate(String(text), currentLanguage);
    window.legacyTranslateTemplate = (text, values = {}) =>
      Object.entries(values).reduce(
        (result, [key, value]) =>
          result.replaceAll(`{{${key}}}`, String(value)),
        translate(String(text), currentLanguage),
      );
    // Translate content inserted by earlier deferred scripts before the observer was attached.
    translateTree(document.body, currentLanguage);
  }

  // تابع‌های کمکی از ابتدا در دسترس‌اند و currentLanguage با انتخاب کاربر به‌روز می‌شود.
  window.LEGACY_TRANSLATE = (source) =>
    translate(String(source), currentLanguage);
  window.LEGACY_TRANSLATE_TEMPLATE = (source, values = {}) =>
    Object.entries(values).reduce(
      (result, [key, value]) => result.replaceAll(`{{${key}}}`, String(value)),
      translate(String(source), currentLanguage),
    );
  window.legacyTranslate = window.LEGACY_TRANSLATE;
  window.legacyTranslateTemplate = window.LEGACY_TRANSLATE_TEMPLATE;

  // پیام‌های پویای سرور با الگوهای مشخص ترجمه می‌شوند و جزئیات خطا هم حفظ می‌شود.
  // translateApiMessage: translate common server messages (consent, status changes, end of cooling-off, setting errors). Names, dates and numbers stay unchanged.
  function translateApiMessage(message) {
    const value = String(message || ""); // Server message as text.
    // Each pattern below matches one known server message and translates its fixed parts.
    // Names, emails, numbers and hashes inside the message stay unchanged.
    let match = value.match(
      /^Your independent consent was (approved|rejected)\.$/,
    );
    if (match)
      return window.LEGACY_TRANSLATE_TEMPLATE(
        "Your independent consent was {{decision}}.",
        { decision: translate(match[1], currentLanguage) },
      );
    match = value.match(
      /^Request moved to (Under Review|Approved|Rejected)\.$/,
    );
    if (match)
      return window.LEGACY_TRANSLATE_TEMPLATE("Request moved to {{status}}.", {
        status: translate(match[1], currentLanguage),
      });
    match = value.match(/^Cooling-off period ends (.+)\.$/);
    if (match) {
      const date = new Date(match[1]);
      const formatted = Number.isNaN(date.getTime())
        ? match[1]
        : date.toLocaleString(document.documentElement.lang || "en-US");
      return window.LEGACY_TRANSLATE_TEMPLATE(
        "Cooling-off period ends {{date}}.",
        { date: formatted },
      );
    }
    match = value.match(/^([a-z_]+) must be true or false\.$/);
    if (match) {
      const labels = {
        beneficiary_approval_required: "beneficiary approval",
        all_beneficiaries_must_approve: "all beneficiaries must approve",
        lawyer_verification_required: "lawyer verification",
        require_death_certificate: "death certificate requirement",
        require_id_document: "identity document requirement",
        requires_admin_execution: "administrator execution approval",
      };
      const setting = labels[match[1]]
        ? translate(labels[match[1]], currentLanguage)
        : match[1];
      return window.LEGACY_TRANSLATE_TEMPLATE(
        "The {{setting}} setting must be true or false.",
        { setting },
      );
    }
    return translate(value, currentLanguage);
  }

  // جزئیات گزارش فعالیت با الگوهای ثابت خوانده می‌شوند؛ نام، ایمیل، شناسه و هش بدون تغییر باقی می‌مانند.
  // LEGACY_TRANSLATE_AUDIT_DETAILS: translate audit log detail lines with fixed patterns while keeping names, ids, emails, percentages and hashes.
  window.LEGACY_TRANSLATE_AUDIT_DETAILS = (detail) => {
    const value = String(detail || ""); // Audit details text as a string.
    // Each entry is: [regular expression, English template, value names].
    // The first pattern that matches wins. Values are placed into {{name}} slots.
    const patterns = [
      [
        /^Administrator role granted to (.+) using the local promotion script\.$/,
        "Administrator role granted to {{email}} using the local promotion script.",
        ["email"],
      ],
      [
        /^Original administrator role restored after schema migration\.$/,
        "Original administrator role restored after schema migration.",
        [],
      ],
      [
        /^Updated beneficiary (\d+) allocation on asset (\d+) to ([\d.]+)%\.$/,
        "Updated beneficiary {{beneficiary}} allocation on asset {{asset}} to {{share}}%.",
        ["beneficiary", "asset", "share"],
      ],
      [
        /^Beneficiary activated their account\.$/,
        "Beneficiary activated their account.",
        [],
      ],
      [
        /^Created asset: (.+) \(ID: (\d+)\)$/,
        "Created asset: {{name}} (ID: {{id}})",
        ["name", "id"],
      ],
      [
        /^Assigned beneficiary (\d+) to asset (\d+) with ([\d.]+)% share\.$/,
        "Assigned beneficiary {{beneficiary}} to asset {{asset}} with {{share}}% share.",
        ["beneficiary", "asset", "share"],
      ],
      [
        /^Created lawyer invitation for (.+)$/,
        "Created lawyer invitation for {{email}}",
        ["email"],
      ],
      [
        /^Lawyer activated their account\.$/,
        "Lawyer activated their account.",
        [],
      ],
      [
        /^Assigned lawyer (\d+) to asset (\d+)$/,
        "Assigned lawyer {{lawyer}} to asset {{asset}}",
        ["lawyer", "asset"],
      ],
      [
        /^Removed lawyer (\d+) from asset (\d+)$/,
        "Removed lawyer {{lawyer}} from asset {{asset}}",
        ["lawyer", "asset"],
      ],
      [
        /^Created beneficiary account: (.+)$/,
        "Created beneficiary account: {{email}}",
        ["email"],
      ],
      [
        /^Updated transfer rules for asset (\d+)$/,
        "Updated transfer rules for asset {{asset}}",
        ["asset"],
      ],
      [
        /^Uploaded (.+) \((.+)\)$/,
        "Uploaded {{title}} ({{filename}})",
        ["title", "filename"],
      ],
      [
        /^Added document record: (.+)$/,
        "Added document record: {{title}}",
        ["title"],
      ],
      [
        /^Reviewed document (\d+): (.+)$/,
        "Reviewed document {{id}}: {{title}}",
        ["id", "title"],
      ],
      [
        /^Deleted document record: (.+)$/,
        "Deleted document record: {{title}}",
        ["title"],
      ],
      [
        /^Created request (\d+) for asset (\d+)$/,
        "Created request {{id}} for asset {{asset}}",
        ["id", "asset"],
      ],
      [
        /^Beneficiary (\d+) (approved|rejected) request (\d+)$/,
        "Beneficiary {{id}} {{decision}} request {{request}}",
        ["id", "decision", "request"],
      ],
      [
        /^Request (\d+) moved to (.+)$/,
        "Request {{id}} moved to {{status}}",
        ["id", "status"],
      ],
      [
        /^Lawyer verified request (\d+)$/,
        "Lawyer verified request {{id}}",
        ["id"],
      ],
      [
        /^Administrator approved execution of request (\d+)(?:: (.+))?$/,
        (match) =>
          match[2]
            ? "Administrator approved execution of request {{id}} with note: {{note}}"
            : "Administrator approved execution of request {{id}}",
        ["id", "note"],
      ],
      [
        /^Transferred ([\d.]+)% of asset (\d+) to beneficiary (\d+); certificate ([^;]+); SHA-256 ([a-f0-9]+)$/i,
        "Transferred {{share}}% of asset {{asset}} to beneficiary {{beneficiary}}; certificate {{certificate}}; SHA-256 {{hash}}",
        ["share", "asset", "beneficiary", "certificate", "hash"],
      ],
    ];
    // Try each pattern until one matches the text.
    for (const [pattern, template, keys] of patterns) {
      const match = value.match(pattern);
      if (!match) continue;
      // The template can be a fixed text or a small function.
      const selectedTemplate =
        typeof template === "function" ? template(match) : template;
      const replacements = {}; // Values for the {{name}} slots.
      keys.forEach((key, index) => {
        const raw = match[index + 1]; // The captured part of the text.
        // Decision and status words are translated. Other values stay as they are.
        replacements[key] =
          key === "decision" || key === "status"
            ? translate(raw, currentLanguage)
            : raw;
      });
      return window.LEGACY_TRANSLATE_TEMPLATE(selectedTemplate, replacements);
    }
    // No pattern matched: translate the whole text with the dictionary.
    return translate(value, currentLanguage);
  };

  // تنظیم پوسته را قبل از نمایش صفحه اعمال می‌کنیم تا رنگ‌های تیره و روشن برای لحظه‌ای چشمک نزنند.
  // Apply the saved theme now, before init(), so the colors do not flash on page load.
  try {
    const earlyTheme = localStorage.getItem("legacy-theme") || "dark";
    document.documentElement.dataset.theme =
      earlyTheme === "light" ? "light" : "dark";
    document.documentElement.style.colorScheme =
      earlyTheme === "light" ? "light" : "dark";
  } catch (_) {
    // Storage is blocked: use the dark theme.
    document.documentElement.dataset.theme = "dark";
    document.documentElement.style.colorScheme = "dark";
  }

  // پاسخ‌های API را هم ترجمه می‌کنیم، اما فقط فیلد پیام؛ نام، ایمیل و اطلاعات شخصی کاربر تغییر نمی‌کنند.
  // installApiMessageLocalization: wrap window.fetch so each response.json() also translates the message text into the user language.
  function installApiMessageLocalization() {
    // Run only once, and only when fetch exists.
    if (window.__legacyFetchLocalized || typeof window.fetch !== "function")
      return;
    window.__legacyFetchLocalized = true;
    const nativeFetch = window.fetch.bind(window); // Keep the real fetch function.
    // Wrap fetch: every response gets a wrapped json() method that translates the message field.
    window.fetch = async (...args) => {
      const response = await nativeFetch(...args);
      const nativeJson = response.json.bind(response); // Keep the real json() method.
      response.json = async (...jsonArgs) => {
        const payload = await nativeJson(...jsonArgs); // Read the real answer.
        // Translate only the message texts. Other fields stay exactly as the server sent them.
        if (payload && typeof payload === "object") {
          if (typeof payload.message === "string")
            payload.message = translateApiMessage(payload.message);
          if (payload.error && typeof payload.error.message === "string")
            payload.error.message = translateApiMessage(payload.error.message);
        }
        return payload;
      };
      return response;
    };
  }
  // Turn on the fetch wrapper, then start the page init below.
  installApiMessageLocalization(); // Turn on translated API messages.

  // Start when the page is ready. If the page is still loading, wait for DOMContentLoaded.
  // Start now when the DOM is ready; otherwise wait for DOMContentLoaded.
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
