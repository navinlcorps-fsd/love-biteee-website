// Tamil for the content pages (draft, needs review by a native speaker before launch).
// Matches an element's exact English text. Long article and FAQ text stays in English for now.
(function () {
  'use strict';
  const TA = {
    'Since 2016 • Built around how you eat': 'எங்கள் அனுபவம் 2016 முதல் • நீங்கள் சாப்பிடும் முறைக்கு ஏற்ப',
    'Ten years of studying how people really eat.': 'மக்கள் உண்மையில் எப்படி சாப்பிடுகிறார்கள் என்பதை பத்து ஆண்டுகளாக ஆராய்ந்து வருகிறோம்.',
    'Not a generic diet. A plan around how you eat.': 'பொதுவான உணவுமுறை அல்ல. நீங்கள் சாப்பிடும் முறைக்கு ஏற்ற திட்டம்.',
    'Since 2016': '2016 முதல்',
    'Your region, your habits': 'உங்கள் பகுதி, உங்கள் பழக்கங்கள்',
    'Food you can keep eating': 'தொடர்ந்து சாப்பிடக்கூடிய உணவு',
    'More about us →': 'எங்களைப் பற்றி மேலும் →',
    'Every plan is built from the foods you already eat.': 'ஒவ்வொரு திட்டமும் நீங்கள் ஏற்கனவே சாப்பிடும் உணவுகளால் உருவாக்கப்படுகிறது.',
    'How it Works': 'எப்படி வேலை செய்கிறது', 'Diet Plans': 'உணவுத் திட்டங்கள்', 'Conditions': 'உடல்நிலைகள்', 'About': 'எங்களைப் பற்றி', 'Personalised Diet for a Healthier You': 'ஆரோக்கியமான உங்களுக்கான தனிப்பயன் உணவு', 'Get My Diet Plan': 'என் உணவுத் திட்டத்தைப் பெறு', 'Weight Loss': 'எடை குறைப்பு', 'Weight Gain': 'எடை அதிகரிப்பு', 'Muscle Building': 'தசை வளர்ச்சி', 'PCOS / PCOD': 'பிசிஓஎஸ் / பிசிஓடி', 'Diabetes Management': 'நீரிழிவு மேலாண்மை', 'Thyroid Care': 'தைராய்டு பராமரிப்பு', 'Heart Health': 'இதய ஆரோக்கியம்', 'General Wellness': 'பொது ஆரோக்கியம்', 'Choose Your Goal': 'உங்கள் இலக்கைத் தேர்ந்தெடுங்கள்', 'Tell Us About You': 'உங்களைப் பற்றிச் சொல்லுங்கள்', 'Get Your Custom Plan': 'உங்கள் தனிப்பயன் திட்டத்தைப் பெறுங்கள்', 'Follow Your Plan': 'திட்டத்தைப் பின்பற்றுங்கள்', 'Simple Plans, Pay Once': 'எளிய திட்டங்கள், ஒரு முறை கட்டணம்', 'Questions People Ask': 'மக்கள் கேட்கும் கேள்விகள்', 
    'Your Indian diet plan,': 'உங்கள் இந்திய உணவுத் திட்டம்,', 'built around you': 'உங்களை மையமாகக் கொண்டது', 'Home-style meals matched to your goal, budget and health.': 'உங்கள் இலக்கு, பட்ஜெட், ஆரோக்கியத்துக்கு ஏற்ற வீட்டு உணவுகள்.', 'See my free numbers': 'என் இலவச எண்களைப் பார்', 'From ₹199': '₹199 முதல்', 'No sales calls': 'விற்பனை அழைப்புகள் இல்லை', 'No auto-renewal': 'தானியங்கி புதுப்பிப்பு இல்லை', 'South Indian flavours': 'தென்னிந்திய சுவைகள்', 'Everyday thali': 'தினசரி தட்டு உணவு', 'Personalised for you': 'உங்களுக்காகவே', 'Home-style Indian food': 'வீட்டு முறை இந்திய உணவு', 'Health-condition friendly': 'உடல்நிலைக்கு ஏற்றது', 'Veg, vegan or non-veg': 'சைவம், வீகன் அல்லது அசைவம்', 'Allergy and food choices': 'ஒவ்வாமை, உணவு விருப்பம்', 'Choose your goal': 'உங்கள் இலக்கைத் தேர்ந்தெடுங்கள்', 'Weight loss': 'எடை குறைப்பு', 'Muscle gain': 'தசை வளர்ச்சி', 'PCOS or PCOD': 'பிசிஓஎஸ் / பிசிஓடி', 'Diabetes': 'நீரிழிவு', 'Thyroid': 'தைராய்டு', 'Eat better': 'நன்றாகச் சாப்பிடுங்கள்', 'How it works': 'எப்படி வேலை செய்கிறது', 'Tell us about you': 'உங்களைப் பற்றிச் சொல்லுங்கள்', 'Body, goal, budget, foods you like.': 'உடல், இலக்கு, பட்ஜெட், பிடித்த உணவுகள்.', 'See your numbers': 'உங்கள் எண்களைப் பாருங்கள்', 'Free calories and protein, before you pay.': 'பணம் செலுத்தும் முன் இலவசமாக கலோரி, புரதம்.', 'Get your plan': 'உங்கள் திட்டத்தைப் பெறுங்கள்', 'A PDF in your inbox, with easy swaps.': 'எளிய மாற்றங்களுடன் PDF உங்கள் இன்பாக்ஸில்.', 'Real food you already know': 'உங்களுக்குத் தெரிந்த உண்மையான உணவு', 'Plans from ₹199. Pay once.': '₹199 முதல் திட்டங்கள். ஒரு முறை மட்டும் செலுத்துங்கள்.', 'See your free numbers first. Pay only when you pick a plan.': 'முதலில் இலவச எண்களைப் பாருங்கள். திட்டம் தேர்ந்தால் மட்டும் செலுத்துங்கள்.', 'See plans': 'திட்டங்களைப் பார்', 'Questions people ask': 'மக்கள் கேட்கும் கேள்விகள்', 'Create my plan': 'என் திட்டத்தை உருவாக்கு', 
    'Results': 'முடிவுகள்', 'See how members did': 'உறுப்பினர்கள் எப்படி செய்தார்கள் என்று பாருங்கள்', 'Indian food, protein and budget guides': 'இந்திய உணவு, புரதம், பட்ஜெட் வழிகாட்டிகள்', 'Plans, pricing, safety and delivery': 'திட்டங்கள், விலை, பாதுகாப்பு, டெலிவரி', 'Before and after, sample cards': 'முன் மற்றும் பின், மாதிரி அட்டைகள்',
    'Programs': 'திட்டங்கள்', 'Why us': 'ஏன் நாங்கள்', 'How it works': 'எப்படி வேலை செய்கிறது', 'Plans': 'விலைத் திட்டங்கள்', 'Resources': 'வளங்கள்',
    'Create my plan': 'என் திட்டத்தை உருவாக்கு', 'Start this plan': 'இந்தத் திட்டத்தைத் தொடங்கு', 'All programs': 'அனைத்துத் திட்டங்கள்', 'All articles': 'அனைத்துக் கட்டுரைகள்',
    'Back to home': 'முகப்புக்குத் திரும்பு', 'See plans': 'திட்டங்களைப் பார்',
    'Health conditions': 'உடல்நலப் பிரச்சினைகள்', 'Goals': 'இலக்குகள்', 'Learn': 'கற்றுக்கொள்', 'Blog': 'வலைப்பதிவு', 'FAQs': 'அடிக்கடி கேட்கப்படும் கேள்விகள்', 'Success stories': 'வெற்றிக் கதைகள்',
    'PCOS or PCOD': 'PCOS அல்லது PCOD', 'Thyroid': 'தைராய்டு', 'Diabetes': 'சர்க்கரை நோய்', 'Weight loss': 'எடை குறைப்பு', 'Muscle gain': 'தசை வளர்ச்சி', 'Eat better': 'நன்றாகச் சாப்பிடு',
    'Plan with dietitian review': 'உணவியல் நிபுணர் மதிப்பாய்வுடன்', 'With dietitian review': 'உணவியல் நிபுணர் மதிப்பாய்வுடன்', 'A steady, home-style plan': 'நிதானமான, வீட்டு பாணித் திட்டம்', 'A gentle, steady plan': 'மென்மையான, நிதானமான திட்டம்',
    'High protein on a budget': 'பட்ஜெட்டில் அதிக புரதம்', 'Balanced everyday meals': 'சமச்சீர் தினசரி உணவு', 'Balanced, home-style meals': 'சமச்சீர் வீட்டு பாணி உணவு',
    'Why Love biteee': 'ஏன் Love biteee', 'A diet plan that fits your food, your budget and your safety, with no calls and no renewals.': 'உங்கள் உணவு, பட்ஜெட், பாதுகாப்புக்கு ஏற்ற உணவுத் திட்டம். அழைப்புகள் இல்லை, தானியங்கி புதுப்பிப்பு இல்லை.',
    'Fits your pocket': 'உங்கள் பட்ஜெட்டுக்குள்', 'Set a daily food budget. We lean on affordable protein like eggs, dal, soya and curd, and show the estimated cost of every day.': 'தினசரி உணவு பட்ஜெட்டை நிர்ணயியுங்கள். முட்டை, பருப்பு, சோயா, தயிர் போன்ற மலிவான புரதத்தை நம்புகிறோம்; ஒவ்வொரு நாளின் மதிப்பிட்ட செலவையும் காட்டுகிறோம்.',
    'Eats like home': 'வீட்டு உணவு போல', 'Idli, dosa, millets, sambar and poriyal. Choose from 81 Indian foods, and swap any item in your plan in one tap.': 'இட்லி, தோசை, சிறுதானியம், சாம்பார், பொரியல். 81 இந்திய உணவுகளிலிருந்து தேர்ந்தெடுங்கள்; எந்த உணவையும் ஒரே தட்டலில் மாற்றுங்கள்.',
    'Calculated, not guessed': 'கணக்கிடப்படுகிறது, ஊகிக்கப்படுவதில்லை', 'Your calories and protein come from a standard formula worked out in code from your body and goal. The AI only suggests dish names and tips, so the numbers are the same every time.': 'உங்கள் கலோரி மற்றும் புரதம் உங்கள் உடல் மற்றும் இலக்கிலிருந்து நிலையான சூத்திரத்தில் கணக்கிடப்படுகிறது. AI உணவுப் பெயர்களையும் குறிப்புகளையும் மட்டுமே பரிந்துரைக்கும்; எண்கள் ஒவ்வொரு முறையும் ஒரே மாதிரி இருக்கும்.',
    'Safe by design': 'பாதுகாப்பாக வடிவமைக்கப்பட்டது', 'Health conditions, allergies, pregnancy and very high or low BMI are sent to a dietitian for review before your plan is sent. We never go below a calorie floor.': 'உடல்நலப் பிரச்சினைகள், ஒவ்வாமை, கர்ப்பம், மிக அதிகம் அல்லது குறைவான BMI ஆகியவை திட்டம் அனுப்பும் முன் உணவியல் நிபுணரிடம் மதிப்பாய்வுக்கு அனுப்பப்படும். குறைந்தபட்ச கலோரி அளவுக்குக் கீழே செல்லமாட்டோம்.',
    'Private by default': 'இயல்பாகவே தனிப்பட்டது', 'Only anonymous details, such as food names, your goal and language, go to the AI model. Your name, phone and email stay with us.': 'உணவுப் பெயர்கள், இலக்கு, மொழி போன்ற பெயரற்ற விவரங்கள் மட்டுமே AI மாதிரிக்குச் செல்லும். உங்கள் பெயர், தொலைபேசி, மின்னஞ்சல் எங்களிடமே இருக்கும்.',
    'No calls, no renewals': 'அழைப்புகள் இல்லை, புதுப்பிப்பு இல்லை', 'Pay once per plan. Nobody phones you, and nothing renews on its own.': 'ஒரு திட்டத்திற்கு ஒரு முறை கட்டணம். யாரும் அழைக்கமாட்டார்கள்; எதுவும் தானாகப் புதுப்பிக்கப்படாது.',
    'Four steps, about two minutes, and you see your numbers before you pay.': 'நான்கு படிகள், சுமார் இரண்டு நிமிடங்கள்; பணம் செலுத்தும் முன் உங்கள் எண்களைப் பார்ப்பீர்கள்.',
    'Tell us about you': 'உங்களைப் பற்றி சொல்லுங்கள்', 'Age, sex, height, weight, how active you are and your goal. Add a daily food budget if you want one.': 'வயது, பாலினம், உயரம், எடை, செயல்பாட்டு நிலை, இலக்கு. விரும்பினால் தினசரி உணவு பட்ஜெட்டையும் சேர்க்கவும்.',
    'Choose your foods': 'உங்கள் உணவுகளைத் தேர்ந்தெடுங்கள்', 'Pick the vegetables, grains, pulses, dairy and non-veg foods you enjoy. Mark allergies and the foods you avoid.': 'உங்களுக்குப் பிடித்த காய்கறி, தானியம், பருப்பு, பால் பொருட்கள், அசைவ உணவுகளைத் தேர்ந்தெடுங்கள். ஒவ்வாமை மற்றும் தவிர்க்கும் உணவுகளைக் குறியுங்கள்.',
    'See your numbers': 'உங்கள் எண்களைப் பாருங்கள்', 'Your daily calories, protein, carbs and fat appear before you pay, so you know what you are buying.': 'பணம் செலுத்தும் முன் உங்கள் தினசரி கலோரி, புரதம், கார்போஹைட்ரேட், கொழுப்பு தெரியும்.',
    'Pay once, get your plan': 'ஒரு முறை செலுத்தி, திட்டத்தைப் பெறுங்கள்', 'Choose a 1, 7 or 14 day plan. A PDF with meals, portions, swaps and cost arrives by email. If you have a health condition, a dietitian reviews it first.': '1, 7 அல்லது 14 நாள் திட்டத்தைத் தேர்ந்தெடுங்கள். உணவுகள், அளவுகள், மாற்றுகள், செலவு அடங்கிய PDF மின்னஞ்சலில் வரும். உடல்நலப் பிரச்சினை இருந்தால் உணவியல் நிபுணர் முதலில் மதிப்பாய்வு செய்வார்.',
    'What is in your plan': 'உங்கள் திட்டத்தில் என்ன இருக்கும்', 'Daily calorie and protein targets, meals built from your foods, portions in household measures, swaps for any item and an estimated cost per day.': 'தினசரி கலோரி மற்றும் புரத இலக்கு, உங்கள் உணவுகளில் அமைந்த உணவு, வீட்டு அளவுகளில் பரிமாணம், எந்த உணவுக்கும் மாற்று, நாளுக்கான மதிப்பிட்ட செலவு.',
    'How the numbers work': 'எண்கள் எப்படி வேலை செய்கின்றன', 'We use the Mifflin-St Jeor formula for resting energy, multiply by your activity level, then adjust gently for your goal. Protein is set per kilogram of body weight.': 'ஓய்வு ஆற்றலுக்கு Mifflin-St Jeor சூத்திரம், அதை உங்கள் செயல்பாட்டு நிலையால் பெருக்கி, இலக்குக்கு ஏற்ப மெதுவாக சரிசெய்கிறோம். புரதம் உடல் எடையின் ஒரு கிலோவுக்கு நிர்ணயிக்கப்படும்.',
    'Choose your plan': 'உங்கள் திட்டத்தைத் தேர்ந்தெடுங்கள்', 'One payment per plan. No renewals, no surprises.': 'ஒரு திட்டத்திற்கு ஒரு முறை கட்டணம். புதுப்பிப்பு இல்லை, ஆச்சரியங்கள் இல்லை.',
    'Starter': 'தொடக்கம்', 'Personal': 'தனிப்பட்டது', 'Plus': 'Plus', 'Most popular': 'மிகவும் பிரபலம்', '1-day plan': '1 நாள் திட்டம்', '7-day plan': '7 நாள் திட்டம்', '14-day plan with dietitian review': '14 நாள் திட்டம், உணவியல் நிபுணர் மதிப்பாய்வுடன்',
    'Calories and protein targets': 'கலோரி மற்றும் புரத இலக்குகள்', 'Foods you chose': 'நீங்கள் தேர்ந்த உணவுகள்', 'Daily cost estimate': 'தினசரி செலவு மதிப்பீடு', '7 days of varied meals': '7 நாட்கள் பல்வகை உணவு', 'One-tap food swaps': 'ஒரே தட்டலில் உணவு மாற்று', 'Budget-matched menu': 'பட்ஜெட்டுக்கு ஏற்ற மெனு', 'Shopping-friendly list': 'கடைக்குச் செல்ல ஏற்ற பட்டியல்',
    '14 days of varied meals': '14 நாட்கள் பல்வகை உணவு', 'Reviewed by a dietitian': 'உணவியல் நிபுணர் மதிப்பாய்வு', 'For health conditions and allergies': 'உடல்நலப் பிரச்சினைகள் மற்றும் ஒவ்வாமைகளுக்கு',
    'Which plan is right for me?': 'எனக்கு எந்தத் திட்டம் சரி?', 'Not sure where to start?': 'எங்கே தொடங்குவது எனத் தெரியவில்லையா?', 'Choose Personal. A week of meals is enough to see what works for you.': 'Personal தேர்ந்தெடுங்கள். ஒரு வார உணவு உங்களுக்கு எது பொருந்தும் எனப் பார்க்கப் போதும்.',
    'Have diabetes, thyroid, PCOS, heart or kidney issues, are pregnant or have an allergy?': 'சர்க்கரை, தைராய்டு, PCOS, இதயம் அல்லது சிறுநீரகப் பிரச்சினை, கர்ப்பம் அல்லது ஒவ்வாமை உள்ளதா?', 'Choose Plus. A dietitian reviews your plan before it is sent.': 'Plus தேர்ந்தெடுங்கள். திட்டம் அனுப்பும் முன் உணவியல் நிபுணர் மதிப்பாய்வு செய்வார்.',
    'Just want to try it?': 'முயற்சி செய்து பார்க்க வேண்டுமா?', 'Starter gives you your targets and one day of meals for ₹199.': 'Starter ₹199-க்கு உங்கள் இலக்குகளையும் ஒரு நாள் உணவையும் தரும்.',
    'Prices are sample prices for this prototype and are confirmed with the client before launch. Plans are general guidance, not medical advice.': 'இவை முன்மாதிரிக்கான மாதிரி விலைகள்; தொடங்கும் முன் உறுதி செய்யப்படும். திட்டங்கள் பொது வழிகாட்டல் மட்டுமே, மருத்துவ ஆலோசனை அல்ல.',
    'Pick a goal or a health condition. Each plan is built from Indian foods you choose.': 'ஒரு இலக்கு அல்லது உடல்நிலையைத் தேர்ந்தெடுங்கள். ஒவ்வொரு திட்டமும் நீங்கள் தேர்ந்த இந்திய உணவுகளில் அமையும்.',
    'Lose weight without giving up the foods you grew up on.': 'நீங்கள் வளர்ந்த உணவுகளை விடாமல் எடை குறையுங்கள்.', 'Eat enough protein to build muscle, without an expensive diet.': 'விலை உயர்ந்த டயட் இல்லாமல் தசை வளர்க்கப் போதுமான புரதம் சாப்பிடுங்கள்.', 'Keep your weight steady and eat in a balanced, home-style way.': 'எடையை நிலையாக வைத்து, சமச்சீராக வீட்டு பாணியில் சாப்பிடுங்கள்.',
    'A plan for PCOS or PCOD, reviewed by a dietitian before it is sent.': 'PCOS அல்லது PCOD-க்கான திட்டம், அனுப்பும் முன் உணவியல் நிபுணர் மதிப்பாய்வுடன்.', 'A balanced plan for people with a thyroid condition, reviewed by a dietitian.': 'தைராய்டு பிரச்சினை உள்ளவர்களுக்கான சமச்சீர் திட்டம், உணவியல் நிபுணர் மதிப்பாய்வுடன்.', 'A plan for people with diabetes, always reviewed by a dietitian.': 'சர்க்கரை நோய் உள்ளவர்களுக்கான திட்டம், எப்போதும் உணவியல் நிபுணர் மதிப்பாய்வுடன்.',
    'How your plan works': 'உங்கள் திட்டம் எப்படி வேலை செய்கிறது', 'Foods you will see': 'நீங்கள் காணும் உணவுகள்',
    'Resources': 'வளங்கள்', 'Learn how to eat well the Indian way.': 'இந்திய முறையில் நன்றாகச் சாப்பிடக் கற்றுக்கொள்ளுங்கள்.', 'Success stories ': 'வெற்றிக் கதைகள்',
    'Sample cards for this prototype. Real, permitted stories replace them before launch.': 'இவை முன்மாதிரிக்கான மாதிரி அட்டைகள். தொடங்கும் முன் அனுமதி பெற்ற உண்மைக் கதைகள் இவற்றை மாற்றும்.',
    'Individual results vary. Figures as reported by members.': 'தனிநபர் முடிவுகள் மாறுபடும். எண்கள் உறுப்பினர்கள் தெரிவித்தபடி.',
    'This page is not on the menu': 'இந்தப் பக்கம் மெனுவில் இல்லை', 'The link may be old or mistyped. Here is where you can go instead.': 'இணைப்பு பழையதாக அல்லது தவறாக இருக்கலாம். இங்கே செல்லலாம்.',
    'Frequently asked questions': 'அடிக்கடி கேட்கப்படும் கேள்விகள்', 'Eat well, the Indian way': 'இந்திய முறையில் நன்றாகச் சாப்பிடுங்கள்'
  };
  const SEL = 'h1,h2,h3,h4,p,li,summary,a,button,.gt,.gs,span,small,b,em,div.dur,div.pr';
  const orig = new WeakMap();
  const apply = lang => {
    document.querySelectorAll(SEL).forEach(e => {
      if (e.children.length && !e.matches('a,button,li,p,summary,h1,h2,h3,span,b')) return;
      if (e.children.length) { if ([...e.children].some(c => !/^(I|BR)$/.test(c.tagName))) return; }
      if (!orig.has(e)) orig.set(e, e.textContent.trim());
      const en = orig.get(e);
      if (TA[en]) e.textContent = lang === 'ta' ? TA[en] : en;
    });
    document.documentElement.lang = lang;
    const a = document.getElementById('l-en'), b = document.getElementById('l-ta');
    if (a) a.setAttribute('aria-pressed', lang === 'en');
    if (b) b.setAttribute('aria-pressed', lang === 'ta');
    try { localStorage.setItem('lb-lang', lang); } catch (x) { /* storage blocked */ }
  };
  const get = () => 'en'; // language switch hidden for now
  const en = document.getElementById('l-en'), ta = document.getElementById('l-ta');
  if (en) en.addEventListener('click', () => apply('en'));
  if (ta) ta.addEventListener('click', () => apply('ta'));
  if (get() === 'ta') apply('ta');
})();
