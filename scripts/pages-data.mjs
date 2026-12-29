// Page definitions and complete 12-language copy for PixelWash intent landing pages.
// Every format, metadata type, and capability stated here matches PixelWashCore
// (JPEG, PNG, WebP, GIF byte-level lossless cleaning; no HEIC/AVIF claims).

export const DEFAULT_SITE_URL = 'https://onemorenpcing.github.io/pixelwash-metadata-cleaner';
export const REPO_URL = 'https://github.com/oneMoreNpcIng/pixelwash-metadata-cleaner';
export const LOCALES = ['en', 'zh', 'ja', 'ko', 'es', 'fr', 'de', 'pt', 'it', 'ru', 'ar', 'hi'];

const SHARED_FAQ_LOSSLESS = {
  en: {
    q: 'Does removing metadata reduce image quality?',
    a: 'No. PixelWash removes only metadata segments and chunks at the byte level and copies image pixel data verbatim without decoding or re-encoding. Color-critical ICC profiles are preserved, and every cleaned file is automatically re-inspected before download.',
  },
  zh: {
    q: '清除元数据会降低图片画质吗？',
    a: '不会。PixelWash 仅在字节层面移除元数据段和块，像素数据原样复制，从不解码或重新编码。关键色彩 ICC 配置文件会被保留，且每个清洗后的文件在下载前都会自动复检。',
  },
  ja: {
    q: 'メタデータを削除すると画質は劣化しますか？',
    a: 'いいえ。PixelWash はメタデータのセグメントやチャンクだけをバイト単位で除去し、画像ピクセルデータは再エンコードせずにそのままコピーします。色管理に重要な ICC プロファイルも保持され、ダウンロード前に自動で再検査されます。',
  },
  ko: {
    q: '메타데이터를 제거하면 이미지 화질이 떨어지나요?',
    a: '아니요. PixelWash는 바이트 단위로 메타데이터 세그먼트와 청크만 제거하며 픽셀 데이터를 디코딩하거나 재인코딩하지 않고 그대로 복사합니다. 색상에 중요한 ICC 프로필은 유지되며 다운로드 전 모든 파일을 자동으로 재검사합니다.',
  },
  es: {
    q: '¿Eliminar los metadatos reduce la calidad de la imagen?',
    a: 'No. PixelWash elimina únicamente los segmentos y bloques de metadatos a nivel de bytes y copia los datos de píxeles tal cual, sin decodificar ni recodificar. Los perfiles de color ICC se conservan y cada archivo limpio se vuelve a inspeccionar automáticamente antes de descargarlo.',
  },
  fr: {
    q: 'La suppression des métadonnées réduit-elle la qualité de l’image ?',
    a: 'Non. PixelWash supprime uniquement les segments et blocs de métadonnées au niveau des octets et copie les données de pixels à l’identique, sans décodage ni réencodage. Les profils colorimétriques ICC sont conservés et chaque fichier nettoyé est réinspecté automatiquement avant le téléchargement.',
  },
  de: {
    q: 'Verringert das Entfernen von Metadaten die Bildqualität?',
    a: 'Nein. PixelWash entfernt ausschließlich Metadaten-Segmente und -Chunks auf Byte-Ebene und kopiert die Bildpixel unverändert ohne Neukodierung. Farbentscheidende ICC-Profile bleiben erhalten, und jede gereinigte Datei wird vor dem Download automatisch erneut geprüft.',
  },
  pt: {
    q: 'Remover metadados reduz a qualidade da imagem?',
    a: 'Não. O PixelWash remove apenas os segmentos e blocos de metadados em nível de bytes e copia os dados de pixels exatamente como estão, sem decodificar nem recodificar. Perfis de cor ICC são preservados e cada arquivo limpo é reinspecionado automaticamente antes do download.',
  },
  it: {
    q: 'Rimuovere i metadati riduce la qualità dell’immagine?',
    a: 'No. PixelWash rimuove solo i segmenti e i blocchi di metadati a livello di byte e copia i dati dei pixel così come sono, senza decodificare né ricodificare. I profili colore ICC vengono preservati e ogni file pulito viene re-ispezionato automaticamente prima del download.',
  },
  ru: {
    q: 'Снижает ли удаление метаданных качество изображения?',
    a: 'Нет. PixelWash удаляет только сегменты и чанки метаданных на уровне байтов и копирует данные пикселей без декодирования и перекодирования. Цветовые профили ICC сохраняются, а каждый очищенный файл автоматически перепроверяется перед скачиванием.',
  },
  ar: {
    q: 'هل يؤدي إزالة البيانات الوصفية إلى تقليل جودة الصورة؟',
    a: 'لا. يزيل PixelWash مقاطع وكتل البيانات الوصفية فقط على مستوى البايت وينسخ بيانات البكسل كما هي دون فك ترميز أو إعادة ترميز. تُحفظ ملفات ألوان ICC المهمة ويُعاد فحص كل ملف منظّف تلقائيًا قبل التنزيل.',
  },
  hi: {
    q: 'क्या मेटाडेटा हटाने से इमेज की गुणवत्ता कम होती है?',
    a: 'नहीं। PixelWash केवल बाइट स्तर पर मेटाडेटा सेगमेंट और चंक हटाता है और बिना डिकोड या री-एनकोड किए पिक्सेल डेटा को ज्यों-का-त्यों कॉपी करता है। रंग-संबंधी ICC प्रोफ़ाइल सुरक्षित रहते हैं और डाउनलोड से पहले हर साफ़ फ़ाइल की दोबारा जाँच होती है।',
  },
};

const SHARED_FAQ_PRIVACY = {
  en: {
    q: 'Are my images really processed locally without uploading?',
    a: 'Yes. PixelWash is a static offline page with no server, no analytics, no cookies, and zero network requests after loading. Your files stay in your browser memory and never leave your device. You can verify the entire open-source implementation yourself:',
    repoLink: true,
  },
  zh: {
    q: '我的图片真的是在本地处理、不会上传吗？',
    a: '是的。PixelWash 是纯静态离线页面，没有服务器、没有统计脚本、没有 Cookie，加载后零网络请求。你的文件只留在浏览器内存中，永不离开你的设备。你可以亲自审查全部开源代码：',
    repoLink: true,
  },
  ja: {
    q: '画像は本当にアップロードされずローカルで処理されますか？',
    a: 'はい。PixelWash はサーバー・解析・Cookie のない静的オフラインページで、読み込み後の通信は一切ありません。ファイルはブラウザ内のメモリにとどまり、端末の外に出ることはありません。オープンソースのコード全体をご自身で確認できます：',
    repoLink: true,
  },
  ko: {
    q: '이미지가 정말 업로드되지 않고 로컬에서만 처리되나요?',
    a: '네. PixelWash는 서버, 분석 도구, 쿠키가 없는 정적 오프라인 페이지이며 로드 후 네트워크 요청이 전혀 없습니다. 파일은 브라우저 메모리 안에만 머물고 기기를 떠나지 않습니다. 전체 오픈소스 코드를 직접 확인할 수 있습니다:',
    repoLink: true,
  },
  es: {
    q: '¿Mis imágenes se procesan realmente en local sin subirse?',
    a: 'Sí. PixelWash es una página estática sin conexión, sin servidor, sin analíticas, sin cookies y sin peticiones de red tras cargar. Tus archivos permanecen en la memoria del navegador y nunca salen de tu dispositivo. Puedes auditar el código abierto completo aquí:',
    repoLink: true,
  },
  fr: {
    q: 'Mes images sont-elles vraiment traitées en local sans aucun envoi ?',
    a: 'Oui. PixelWash est une page statique hors ligne sans serveur, sans suivi, sans cookies et sans requête réseau après le chargement. Vos fichiers restent dans la mémoire du navigateur et ne quittent jamais votre appareil. Vous pouvez vérifier le code source ouvert complet ici :',
    repoLink: true,
  },
  de: {
    q: 'Werden meine Bilder wirklich lokal ohne Upload verarbeitet?',
    a: 'Ja. PixelWash ist eine statische Offline-Seite ohne Server, ohne Tracking, ohne Cookies und ohne Netzwerkanfragen nach dem Laden. Ihre Dateien bleiben im Arbeitsspeicher des Browsers und verlassen Ihr Gerät nie. Den gesamten Open-Source-Code können Sie selbst prüfen:',
    repoLink: true,
  },
  pt: {
    q: 'Minhas imagens são realmente processadas localmente sem upload?',
    a: 'Sim. O PixelWash é uma página estática offline sem servidor, sem rastreamento, sem cookies e sem requisições de rede após o carregamento. Seus arquivos permanecem na memória do navegador e nunca saem do dispositivo. Você pode verificar todo o código aberto aqui:',
    repoLink: true,
  },
  it: {
    q: 'Le mie immagini vengono davvero elaborate in locale senza caricamenti?',
    a: 'Sì. PixelWash è una pagina statica offline senza server, senza tracciamento, senza cookie e senza richieste di rete dopo il caricamento. I file restano nella memoria del browser e non lasciano mai il dispositivo. Puoi verificare l’intero codice open source qui:',
    repoLink: true,
  },
  ru: {
    q: 'Изображения действительно обрабатываются локально без загрузки на сервер?',
    a: 'Да. PixelWash — это статическая офлайн-страница без сервера, аналитики, cookies и сетевых запросов после загрузки. Файлы остаются в памяти браузера и никогда не покидают ваше устройство. Вы можете лично проверить весь открытый исходный код:',
    repoLink: true,
  },
  ar: {
    q: 'هل تُعالج صوري محليًا بالفعل دون رفعها إلى أي خادم؟',
    a: 'نعم. PixelWash صفحة ثابتة تعمل دون اتصال بالإنترنت، بلا خادم وبلا تحليلات وبلا ملفات تعريف ارتباط وبلا أي طلبات شبكة بعد التحميل. تبقى ملفاتك في ذاكرة المتصفح ولا تغادر جهازك أبدًا. يمكنك مراجعة الكود مفتوح المصدر بالكامل بنفسك:',
    repoLink: true,
  },
  hi: {
    q: 'क्या मेरी इमेज सच में बिना अपलोड हुए लोकल रूप से प्रोसेस होती हैं?',
    a: 'हाँ। PixelWash एक स्टैटिक ऑफ़लाइन पेज है जिसमें कोई सर्वर, कोई एनालिटिक्स, कोई कुकी और लोड होने के बाद कोई नेटवर्क अनुरोध नहीं है। आपकी फ़ाइलें ब्राउज़र मेमोरी में ही रहती हैं और डिवाइस से बाहर नहीं जातीं। आप पूरा ओपन-सोर्स कोड स्वयं जाँच सकते हैं:',
    repoLink: true,
  },
};

function makePage(slug, navKey, i18nByLocale) {
  const i18n = {};
  for (const loc of LOCALES) {
    const entry = i18nByLocale[loc];
    i18n[loc] = {
      title: entry.title,
      description: entry.description,
      h1: entry.h1,
      intro: entry.intro,
      faq: [
        entry.faq1,
        SHARED_FAQ_LOSSLESS[loc],
        SHARED_FAQ_PRIVACY[loc],
      ],
    };
  }
  return { slug, navKey, i18n };
}

export const PAGES = [
  makePage('remove-exif', 'nav_remove_exif', {
    en: {
      title: 'Remove EXIF Metadata from Photos Locally (Lossless) — PixelWash',
      description: 'Inspect and strip EXIF, camera model, timestamps, GPS, XMP, and IPTC metadata from JPEG, PNG, WebP, and GIF images locally in your browser without losing quality.',
      h1: 'Remove EXIF Metadata from Photos',
      intro: 'Inspect camera model, software, author, timestamps, and GPS tags embedded in JPEG, PNG, WebP, and GIF files—then strip them losslessly in one click right in your browser.',
      faq1: {
        q: 'Which EXIF and metadata fields does PixelWash remove?',
        a: 'PixelWash inspects and removes JPEG APP1 EXIF/XMP, APP13 Photoshop/IPTC, COM comments, APP11 C2PA/JUMBF, PNG eXIf/tEXt/iTXt/zTXt/caBX/tIME chunks, WebP EXIF/XMP/C2PA/JUMB chunks, and GIF comment/plain-text/XMP extensions. Unsupported formats like HEIC or AVIF are refused explicitly rather than re-encoded.',
      },
    },
    zh: {
      title: '本地无损清除照片 EXIF 元数据 — PixelWash',
      description: '在浏览器本地检查并无损清除 JPEG、PNG、WebP、GIF 图片中的 EXIF、相机型号、拍摄时间、GPS、XMP 与 IPTC 元数据，零上传、不降画质。',
      h1: '清除照片 EXIF 元数据',
      intro: '在浏览器中即时检查 JPEG、PNG、WebP 与 GIF 文件内嵌的相机型号、软件、作者、时间戳和 GPS 信息，一键逐字节无损清除。',
      faq1: {
        q: 'PixelWash 会清除哪些 EXIF 与元数据字段？',
        a: 'PixelWash 会检查并移除 JPEG 的 APP1 EXIF/XMP、APP13 Photoshop/IPTC、COM 注释与 APP11 C2PA/JUMBF，PNG 的 eXIf/tEXt/iTXt/zTXt/caBX/tIME，WebP 的 EXIF/XMP/C2PA/JUMB，以及 GIF 的注释/纯文本/XMP 扩展。HEIC、AVIF 等暂不支持的格式会明确提示拒绝，而不会转码降质。',
      },
    },
    ja: {
      title: '写真の EXIF メタデータをローカルで無劣化削除 — PixelWash',
      description: 'JPEG・PNG・WebP・GIF 画像の EXIF、カメラ機種、撮影日時、GPS、XMP、IPTC メタデータをブラウザ内で無劣化削除。アップロード不要。',
      h1: '写真の EXIF メタデータを削除',
      intro: 'JPEG・PNG・WebP・GIF に含まれるカメラ機種、ソフト名、作成者、撮影日時、GPS タグを端末内で検査し、ワンクリックで無劣化除去します。',
      faq1: {
        q: 'PixelWash はどの EXIF・メタデータ項目を削除しますか？',
        a: 'JPEG の APP1 EXIF/XMP・APP13 Photoshop/IPTC・COM コメント・APP11 C2PA/JUMBF、PNG の eXIf/tEXt/iTXt/zTXt/caBX/tIME、WebP の EXIF/XMP/C2PA/JUMB、GIF のコメント・プレーンテキスト・XMP 拡張を検査・削除します。HEIC や AVIF などの未対応形式は再エンコードせず明示的に拒否します。',
      },
    },
    ko: {
      title: '사진 EXIF 메타데이터 로컬 무손실 제거 — PixelWash',
      description: 'JPEG, PNG, WebP, GIF 이미지의 EXIF, 카메라 모델, 촬영 날짜, GPS, XMP, IPTC 메타데이터를 브라우저에서 화질 손실 없이 로컬로 제거합니다.',
      h1: '사진 EXIF 메타데이터 제거',
      intro: 'JPEG, PNG, WebP, GIF 파일에 숨겨진 카메라 모델, 소프트웨어, 작성자, 촬영 시간, GPS 태그를 브라우저에서 즉시 확인하고 한 번의 클릭으로 무손실 제거하세요.',
      faq1: {
        q: 'PixelWash는 어떤 EXIF 및 메타데이터 항목을 제거하나요?',
        a: 'JPEG의 APP1 EXIF/XMP, APP13 Photoshop/IPTC, COM 주석, APP11 C2PA/JUMBF, PNG의 eXIf/tEXt/iTXt/zTXt/caBX/tIME, WebP의 EXIF/XMP/C2PA/JUMB, GIF의 주석/일반 텍스트/XMP 확장을 검사하고 제거합니다. HEIC나 AVIF 같은 미지원 형식은 재인코딩하지 않고 명확히 거부합니다.',
      },
    },
    es: {
      title: 'Eliminar metadatos EXIF de fotos localmente (sin pérdida) — PixelWash',
      description: 'Inspecciona y elimina EXIF, modelo de cámara, fechas, GPS, XMP e IPTC de imágenes JPEG, PNG, WebP y GIF directamente en tu navegador sin perder calidad.',
      h1: 'Eliminar metadatos EXIF de fotos',
      intro: 'Revisa el modelo de cámara, software, autor, fechas y etiquetas GPS incrustados en archivos JPEG, PNG, WebP y GIF, y elimínalos sin pérdida en un clic desde tu navegador.',
      faq1: {
        q: '¿Qué campos EXIF y metadatos elimina PixelWash?',
        a: 'PixelWash detecta y elimina JPEG APP1 EXIF/XMP, APP13 Photoshop/IPTC, comentarios COM y APP11 C2PA/JUMBF; bloques PNG eXIf/tEXt/iTXt/zTXt/caBX/tIME; bloques WebP EXIF/XMP/C2PA/JUMB; y extensiones GIF de comentario, texto plano y XMP. Formatos no compatibles como HEIC o AVIF se rechazan explícitamente sin recodificar.',
      },
    },
    fr: {
      title: 'Supprimer les métadonnées EXIF des photos en local (sans perte) — PixelWash',
      description: 'Inspectez et supprimez les données EXIF, modèle d’appareil, dates, GPS, XMP et IPTC des images JPEG, PNG, WebP et GIF dans votre navigateur sans perte de qualité.',
      h1: 'Supprimer les métadonnées EXIF des photos',
      intro: 'Détectez le modèle d’appareil photo, le logiciel, l’auteur, les dates et les balises GPS dans vos fichiers JPEG, PNG, WebP et GIF, puis supprimez-les sans perte en un clic.',
      faq1: {
        q: 'Quels champs EXIF et métadonnées PixelWash supprime-t-il ?',
        a: 'PixelWash inspecte et supprime les segments JPEG APP1 EXIF/XMP, APP13 Photoshop/IPTC, COM et APP11 C2PA/JUMBF, les blocs PNG eXIf/tEXt/iTXt/zTXt/caBX/tIME, les blocs WebP EXIF/XMP/C2PA/JUMB, ainsi que les extensions GIF commentaire, texte brut et XMP. Les formats non pris en charge comme HEIC ou AVIF sont refusés explicitement plutôt que réencodés.',
      },
    },
    de: {
      title: 'EXIF-Metadaten lokal & verlustfrei aus Fotos entfernen — PixelWash',
      description: 'Prüfen und entfernen Sie EXIF, Kameramodell, Zeitstempel, GPS, XMP und IPTC aus JPEG-, PNG-, WebP- und GIF-Bildern direkt im Browser ohne Qualitätsverlust.',
      h1: 'EXIF-Metadaten aus Fotos entfernen',
      intro: 'Prüfen Sie Kameramodell, Software, Autor, Zeitstempel und GPS-Daten in JPEG-, PNG-, WebP- und GIF-Dateien und entfernen Sie sie verlustfrei mit einem Klick im Browser.',
      faq1: {
        q: 'Welche EXIF- und Metadatenfelder entfernt PixelWash?',
        a: 'PixelWash erkennt und entfernt JPEG APP1 EXIF/XMP, APP13 Photoshop/IPTC, COM-Kommentare und APP11 C2PA/JUMBF, PNG-Chunks eXIf/tEXt/iTXt/zTXt/caBX/tIME, WebP-Chunks EXIF/XMP/C2PA/JUMB sowie GIF-Kommentar-, Klartext- und XMP-Erweiterungen. Nicht unterstützte Formate wie HEIC oder AVIF werden ausdrücklich abgelehnt statt neu kodiert.',
      },
    },
    pt: {
      title: 'Remover metadados EXIF de fotos localmente (sem perda) — PixelWash',
      description: 'Inspecione e remova EXIF, modelo da câmera, datas, GPS, XMP e IPTC de imagens JPEG, PNG, WebP e GIF no navegador, sem upload e sem perda de qualidade.',
      h1: 'Remover metadados EXIF de fotos',
      intro: 'Verifique modelo de câmera, software, autor, datas e tags GPS em arquivos JPEG, PNG, WebP e GIF e remova tudo sem perda em um clique direto no navegador.',
      faq1: {
        q: 'Quais campos EXIF e metadados o PixelWash remove?',
        a: 'O PixelWash inspeciona e remove JPEG APP1 EXIF/XMP, APP13 Photoshop/IPTC, comentários COM e APP11 C2PA/JUMBF; blocos PNG eXIf/tEXt/iTXt/zTXt/caBX/tIME; blocos WebP EXIF/XMP/C2PA/JUMB; e extensões GIF de comentário, texto simples e XMP. Formatos não suportados como HEIC ou AVIF são recusados explicitamente em vez de recodificados.',
      },
    },
    it: {
      title: 'Rimuovi metadati EXIF dalle foto in locale (senza perdita) — PixelWash',
      description: 'Ispeziona e rimuovi EXIF, modello fotocamera, date, GPS, XMP e IPTC da immagini JPEG, PNG, WebP e GIF nel browser senza perdita di qualità.',
      h1: 'Rimuovi metadati EXIF dalle foto',
      intro: 'Controlla modello della fotocamera, software, autore, date e tag GPS nei file JPEG, PNG, WebP e GIF, quindi rimuovili senza perdita con un clic nel browser.',
      faq1: {
        q: 'Quali campi EXIF e metadati rimuove PixelWash?',
        a: 'PixelWash rileva e rimuove JPEG APP1 EXIF/XMP, APP13 Photoshop/IPTC, commenti COM e APP11 C2PA/JUMBF, chunk PNG eXIf/tEXt/iTXt/zTXt/caBX/tIME, chunk WebP EXIF/XMP/C2PA/JUMB ed estensioni GIF di commento, testo semplice e XMP. I formati non supportati come HEIC o AVIF vengono rifiutati esplicitamente senza ricodifica.',
      },
    },
    ru: {
      title: 'Удалить EXIF-метаданные из фото локально (без потерь) — PixelWash',
      description: 'Проверяйте и удаляйте EXIF, модель камеры, дату съёмки, GPS, XMP и IPTC из JPEG, PNG, WebP и GIF прямо в браузере без потери качества.',
      h1: 'Удалить EXIF-метаданные из фото',
      intro: 'Проверьте модель камеры, программу, автора, дату съёмки и GPS-теги в файлах JPEG, PNG, WebP и GIF, а затем удалите их побайтно без потерь в один клик.',
      faq1: {
        q: 'Какие поля EXIF и метаданных удаляет PixelWash?',
        a: 'PixelWash находит и удаляет JPEG APP1 EXIF/XMP, APP13 Photoshop/IPTC, комментарии COM и APP11 C2PA/JUMBF, чанки PNG eXIf/tEXt/iTXt/zTXt/caBX/tIME, чанки WebP EXIF/XMP/C2PA/JUMB, а также расширения GIF (комментарии, обычный текст и XMP). Неподдерживаемые форматы вроде HEIC или AVIF явно отклоняются без перекодирования.',
      },
    },
    ar: {
      title: 'إزالة بيانات EXIF الوصفية من الصور محليًا (بلا فقدان) — PixelWash',
      description: 'افحص وأزل بيانات EXIF وطراز الكاميرا والتاريخ وGPS وXMP وIPTC من صور JPEG وPNG وWebP وGIF محليًا في متصفحك دون أي فقدان للجودة.',
      h1: 'إزالة بيانات EXIF الوصفية من الصور',
      intro: 'تحقّق من طراز الكاميرا والبرنامج والمؤلف والتواريخ ووسوم GPS المضمّنة في ملفات JPEG وPNG وWebP وGIF، ثم أزلها بلا فقدان بنقرة واحدة داخل متصفحك.',
      faq1: {
        q: 'ما حقول EXIF والبيانات الوصفية التي يزيلها PixelWash؟',
        a: 'يفحص PixelWash ويزيل مقاطع JPEG APP1 EXIF/XMP وAPP13 Photoshop/IPTC وتعليقات COM وAPP11 C2PA/JUMBF، وكتل PNG eXIf/tEXt/iTXt/zTXt/caBX/tIME، وكتل WebP EXIF/XMP/C2PA/JUMB، وملحقات GIF للتعليقات والنص العادي وXMP. تُرفض الصيغ غير المدعومة مثل HEIC أو AVIF صراحةً دون إعادة ترميز.',
      },
    },
    hi: {
      title: 'फ़ोटो से EXIF मेटाडेटा लोकल व लॉसलेस हटाएँ — PixelWash',
      description: 'JPEG, PNG, WebP और GIF इमेज से EXIF, कैमरा मॉडल, तारीख, GPS, XMP और IPTC मेटाडेटा बिना गुणवत्ता खोए सीधे अपने ब्राउज़र में जाँचें और हटाएँ।',
      h1: 'फ़ोटो से EXIF मेटाडेटा हटाएँ',
      intro: 'JPEG, PNG, WebP और GIF फ़ाइलों में छिपे कैमरा मॉडल, सॉफ़्टवेयर, लेखक, समय और GPS टैग जाँचें और ब्राउज़र में एक क्लिक से लॉसलेस हटाएँ।',
      faq1: {
        q: 'PixelWash कौन-से EXIF और मेटाडेटा फ़ील्ड हटाता है?',
        a: 'PixelWash JPEG के APP1 EXIF/XMP, APP13 Photoshop/IPTC, COM टिप्पणियाँ और APP11 C2PA/JUMBF, PNG के eXIf/tEXt/iTXt/zTXt/caBX/tIME चंक, WebP के EXIF/XMP/C2PA/JUMB चंक, और GIF के कमेंट/प्लेन-टेक्स्ट/XMP एक्सटेंशन जाँचकर हटाता है। HEIC या AVIF जैसे असमर्थित फ़ॉर्मेट को री-एनकोड करने के बजाय स्पष्ट रूप से अस्वीकार किया जाता है।',
      },
    },
  }),

  makePage('remove-gps-from-photo', 'nav_remove_gps', {
    en: {
      title: 'Remove GPS Location from Photos Locally (Lossless) — PixelWash',
      description: 'Detect and erase hidden GPS coordinates from JPEG, PNG, and WebP photos in your browser before sharing. 100% local, zero uploads, lossless.',
      h1: 'Remove GPS Location from Photos',
      intro: 'Check whether your photos contain embedded GPS coordinates inside EXIF metadata and strip location data completely on-device before posting or sharing.',
      faq1: {
        q: 'How does PixelWash detect and remove GPS coordinates?',
        a: 'PixelWash parses the TIFF/EXIF header in JPEG APP1, PNG eXIf, and WebP EXIF chunks to detect GPS IFD pointers and tag counts. When you clean the photo, the entire EXIF metadata segment or chunk is removed byte-for-byte, and automatic re-inspection confirms zero GPS tags remain.',
      },
    },
    zh: {
      title: '本地无损清除照片 GPS 位置信息 — PixelWash',
      description: '分享照片前，在浏览器本地检测并彻底清除 JPEG、PNG、WebP 照片中的隐藏 GPS 坐标，100% 本地处理、零上传、无损画质。',
      h1: '清除照片 GPS 位置信息',
      intro: '发布或发送照片前，在本机检查 EXIF 中是否嵌有 GPS 经纬度信息，并一键彻底移除位置数据。',
      faq1: {
        q: 'PixelWash 如何检测并移除 GPS 坐标？',
        a: 'PixelWash 会解析 JPEG APP1、PNG eXIf 与 WebP EXIF 中的 TIFF/EXIF 结构，定位 GPS IFD 指针与标签数量。点击清洗后，整个 EXIF 元数据段/块会被逐字节移除，并自动复检确认不再包含任何 GPS 标签。',
      },
    },
    ja: {
      title: '写真の GPS 位置情報をローカルで無劣化削除 — PixelWash',
      description: '共有前に JPEG・PNG・WebP 写真に含まれる GPS 座標をブラウザ内で検出し完全削除。100% ローカル処理、アップロード不要、無劣化。',
      h1: '写真の GPS 位置情報を削除',
      intro: '写真を投稿・共有する前に、EXIF メタデータ内の GPS 座標を端末上で検査し、位置情報を完全に除去します。',
      faq1: {
        q: 'PixelWash はどのように GPS 座標を検出・削除しますか？',
        a: 'JPEG APP1、PNG eXIf、WebP EXIF チャンク内の TIFF/EXIF ヘッダを解析し、GPS IFD ポインタとタグ数を検出します。洗浄時に EXIF メタデータ全体をバイト単位で除去し、自動再検査で GPS タグが残っていないことを確認します。',
      },
    },
    ko: {
      title: '사진에서 GPS 위치 정보 로컬 무손실 제거 — PixelWash',
      description: '공유하기 전에 브라우저에서 JPEG, PNG, WebP 사진의 숨겨진 GPS 좌표를 감지하고 완전히 제거하세요. 100% 로컬 처리, 업로드 없음, 무손실.',
      h1: '사진에서 GPS 위치 정보 제거',
      intro: '사진을 게시하거나 보내기 전에 EXIF 메타데이터에 포함된 GPS 좌표를 기기에서 바로 확인하고 위치 데이터를 완전히 삭제하세요.',
      faq1: {
        q: 'PixelWash는 GPS 좌표를 어떻게 감지하고 제거하나요?',
        a: 'PixelWash는 JPEG APP1, PNG eXIf, WebP EXIF 청크의 TIFF/EXIF 헤더를 분석해 GPS IFD 포인터와 태그 수를 찾아냅니다. 정리 시 EXIF 메타데이터 세그먼트/청크 전체를 바이트 단위로 제거하고 자동 재검사로 GPS 태그가 0건임을 확인합니다.',
      },
    },
    es: {
      title: 'Eliminar ubicación GPS de fotos localmente (sin pérdida) — PixelWash',
      description: 'Detecta y borra coordenadas GPS ocultas en fotos JPEG, PNG y WebP directamente en tu navegador antes de compartirlas. 100% local y sin pérdida.',
      h1: 'Eliminar ubicación GPS de fotos',
      intro: 'Comprueba si tus fotos contienen coordenadas GPS dentro de los metadatos EXIF y elimina los datos de ubicación en tu dispositivo antes de publicar o enviar.',
      faq1: {
        q: '¿Cómo detecta y elimina PixelWash las coordenadas GPS?',
        a: 'PixelWash analiza la cabecera TIFF/EXIF en JPEG APP1, PNG eXIf y WebP EXIF para detectar punteros GPS IFD y etiquetas de ubicación. Al limpiar la foto, elimina por completo el segmento o bloque EXIF a nivel de bytes y vuelve a inspeccionarla para confirmar que no quedan etiquetas GPS.',
      },
    },
    fr: {
      title: 'Supprimer la position GPS d’une photo en local (sans perte) — PixelWash',
      description: 'Détectez et effacez les coordonnées GPS cachées des photos JPEG, PNG et WebP dans votre navigateur avant partage. 100 % local, sans envoi et sans perte.',
      h1: 'Supprimer la position GPS d’une photo',
      intro: 'Vérifiez si vos photos contiennent des coordonnées GPS dans leurs métadonnées EXIF et effacez toute donnée de localisation sur votre appareil avant de les partager.',
      faq1: {
        q: 'Comment PixelWash détecte-t-il et supprime-t-il les coordonnées GPS ?',
        a: 'PixelWash analyse l’en-tête TIFF/EXIF dans les segments JPEG APP1, PNG eXIf et WebP EXIF pour repérer le pointeur GPS IFD et le nombre de balises. Lors du nettoyage, le segment ou bloc EXIF entier est retiré octet par octet, puis une réinspection confirme qu’aucune donnée GPS ne subsiste.',
      },
    },
    de: {
      title: 'GPS-Standortdaten lokal & verlustfrei aus Fotos entfernen — PixelWash',
      description: 'Erkennen und löschen Sie versteckte GPS-Koordinaten aus JPEG-, PNG- und WebP-Fotos direkt im Browser vor dem Teilen. 100 % lokal und verlustfrei.',
      h1: 'GPS-Standortdaten aus Fotos entfernen',
      intro: 'Prüfen Sie vor dem Teilen, ob Ihre Fotos eingebettete GPS-Koordinaten in den EXIF-Metadaten enthalten, und entfernen Sie Standortdaten vollständig auf Ihrem Gerät.',
      faq1: {
        q: 'Wie erkennt und entfernt PixelWash GPS-Koordinaten?',
        a: 'PixelWash liest den TIFF/EXIF-Header in JPEG APP1, PNG eXIf und WebP EXIF, um GPS-IFD-Zeiger und Tag-Anzahl zu erkennen. Beim Reinigen wird das gesamte EXIF-Segment bzw. der Chunk Byte für Byte entfernt und durch automatische Nachprüfung bestätigt, dass keine GPS-Daten mehr vorhanden sind.',
      },
    },
    pt: {
      title: 'Remover localização GPS de fotos localmente (sem perda) — PixelWash',
      description: 'Detecte e apague coordenadas GPS ocultas de fotos JPEG, PNG e WebP no navegador antes de compartilhar. 100% local, sem upload e sem perda.',
      h1: 'Remover localização GPS de fotos',
      intro: 'Verifique se suas fotos contêm coordenadas GPS nos metadados EXIF e remova os dados de localização no próprio dispositivo antes de publicar ou enviar.',
      faq1: {
        q: 'Como o PixelWash detecta e remove coordenadas GPS?',
        a: 'O PixelWash analisa o cabeçalho TIFF/EXIF nos blocos JPEG APP1, PNG eXIf e WebP EXIF para identificar ponteiros GPS IFD e tags de localização. Ao limpar, remove o segmento ou bloco EXIF inteiro byte a byte e reinspeciona automaticamente para confirmar zero tags GPS.',
      },
    },
    it: {
      title: 'Rimuovi posizione GPS dalle foto in locale (senza perdita) — PixelWash',
      description: 'Rileva e cancella le coordinate GPS nascoste nelle foto JPEG, PNG e WebP direttamente nel browser prima di condividerle. 100% locale e senza perdita.',
      h1: 'Rimuovi posizione GPS dalle foto',
      intro: 'Verifica se le tue foto contengono coordinate GPS nei metadati EXIF e rimuovi i dati di posizione direttamente sul dispositivo prima di pubblicarle o inviarle.',
      faq1: {
        q: 'Come rileva e rimuove le coordinate GPS PixelWash?',
        a: 'PixelWash analizza l’intestazione TIFF/EXIF nei segmenti JPEG APP1, PNG eXIf e WebP EXIF per rilevare i puntatori GPS IFD e i relativi tag. Durante la pulizia rimuove l’intero segmento o chunk EXIF byte per byte e riverifica automaticamente che non restino dati GPS.',
      },
    },
    ru: {
      title: 'Удалить GPS-координаты из фото локально (без потерь) — PixelWash',
      description: 'Найдите и удалите скрытые GPS-координаты из фото JPEG, PNG и WebP прямо в браузере перед публикацией. 100% локально, без загрузки и потерь.',
      h1: 'Удалить GPS-координаты из фото',
      intro: 'Проверьте, содержат ли ваши фотографии встроенные GPS-координаты в метаданных EXIF, и полностью удалите геолокацию на устройстве перед отправкой.',
      faq1: {
        q: 'Как PixelWash находит и удаляет GPS-координаты?',
        a: 'PixelWash разбирает заголовок TIFF/EXIF в сегментах JPEG APP1, PNG eXIf и WebP EXIF, обнаруживая указатель GPS IFD и число GPS-тегов. При очистке весь сегмент или чанк EXIF удаляется побайтно, а автоматическая перепроверка подтверждает отсутствие GPS-данных.',
      },
    },
    ar: {
      title: 'إزالة موقع GPS من الصور محليًا (بلا فقدان) — PixelWash',
      description: 'اكشف واحذف إحداثيات GPS المخفية من صور JPEG وPNG وWebP داخل متصفحك قبل مشاركتها. محلي 100٪ وبلا رفع وبلا فقدان للجودة.',
      h1: 'إزالة موقع GPS من الصور',
      intro: 'تحقّق مما إذا كانت صورك تحتوي على إحداثيات GPS داخل بيانات EXIF وأزل بيانات الموقع بالكامل على جهازك قبل النشر أو الإرسال.',
      faq1: {
        q: 'كيف يكتشف PixelWash إحداثيات GPS ويزيلها؟',
        a: 'يحلّل PixelWash ترويسة TIFF/EXIF داخل مقاطع JPEG APP1 وPNG eXIf وWebP EXIF لرصد مؤشر GPS IFD وعدد الوسوم. وعند التنظيف يُزال مقطع أو كتلة EXIF بالكامل بايتًا ببايت، ثم يؤكد الفحص التلقائي عدم بقاء أي وسوم GPS.',
      },
    },
    hi: {
      title: 'फ़ोटो से GPS लोकेशन लोकल व लॉसलेस हटाएँ — PixelWash',
      description: 'शेयर करने से पहले अपने ब्राउज़र में JPEG, PNG और WebP फ़ोटो से छिपे GPS निर्देशांक पहचानें और मिटाएँ। 100% लोकल, बिना अपलोड, लॉसलेस।',
      h1: 'फ़ोटो से GPS लोकेशन हटाएँ',
      intro: 'जाँचें कि आपकी फ़ोटो के EXIF मेटाडेटा में GPS निर्देशांक छिपे हैं या नहीं, और पोस्ट या शेयर करने से पहले डिवाइस पर ही लोकेशन डेटा पूरी तरह हटाएँ।',
      faq1: {
        q: 'PixelWash GPS निर्देशांक कैसे पहचानता और हटाता है?',
        a: 'PixelWash JPEG APP1, PNG eXIf और WebP EXIF चंक में TIFF/EXIF हेडर पढ़कर GPS IFD पॉइंटर और टैग की संख्या पता लगाता है। सफ़ाई के समय पूरा EXIF सेगमेंट या चंक बाइट-दर-बाइट हटाया जाता है और दोबारा जाँच से पुष्टि होती है कि कोई GPS टैग नहीं बचा।',
      },
    },
  }),

  makePage('remove-c2pa-metadata', 'nav_remove_c2pa', {
    en: {
      title: 'Remove C2PA Metadata & Content Credentials Locally — PixelWash',
      description: 'Inspect and remove C2PA Content Credentials (JUMBF boxes, caBX, C2PA/JUMB chunks, XMP references) from JPEG, PNG, WebP, and GIF images locally and losslessly.',
      h1: 'Remove C2PA Metadata & Content Credentials',
      intro: 'Detect C2PA JUMBF manifests and XMP references in JPEG, PNG, WebP, and GIF images and strip them byte-for-byte in your browser without touching pixel data.',
      faq1: {
        q: 'Where are C2PA Content Credentials stored and how does PixelWash strip them?',
        a: 'C2PA manifests are embedded in JPEG APP11 JUMBF segments, PNG caBX chunks, WebP C2PA/JUMB chunks, and XMP references (including in GIF). PixelWash detects these structures and drops those metadata segments/chunks verbatim without re-encoding the image.',
      },
    },
    zh: {
      title: '本地无损清除 C2PA 元数据与内容凭证 — PixelWash',
      description: '在浏览器本地检测并无损清除 JPEG、PNG、WebP、GIF 中的 C2PA 内容凭证（APP11 JUMBF、PNG caBX、WebP C2PA/JUMB 及 XMP 引用）。',
      h1: '清除 C2PA 元数据与内容凭证',
      intro: '检测 JPEG、PNG、WebP 与 GIF 图片中的 C2PA JUMBF 清单及 XMP 引用，并在浏览器中逐字节无损清除，完全不触碰像素数据。',
      faq1: {
        q: 'C2PA 内容凭证存储在哪里？PixelWash 如何清除它？',
        a: 'C2PA 清单通常嵌入在 JPEG 的 APP11 JUMBF 段、PNG 的 caBX 块、WebP 的 C2PA/JUMB 块以及 XMP 引用（含 GIF XMP）中。PixelWash 会识别这些结构并直接丢弃对应的元数据段/块，无需重新编码图片。',
      },
    },
    ja: {
      title: 'C2PA メタデータ・コンテンツクレデンシャルをローカル削除 — PixelWash',
      description: 'JPEG・PNG・WebP・GIF 画像の C2PA コンテンツクレデンシャル（APP11 JUMBF、caBX、C2PA/JUMB、XMP 参照）をブラウザ内で無劣化検出・削除。',
      h1: 'C2PA メタデータ・コンテンツクレデンシャルを削除',
      intro: 'JPEG・PNG・WebP・GIF に埋め込まれた C2PA JUMBF マニフェストや XMP 参照を検出し、ピクセルデータに触れずブラウザ内でバイト単位に除去します。',
      faq1: {
        q: 'C2PA コンテンツクレデンシャルはどこに保存され、どう削除されますか？',
        a: 'C2PA マニフェストは JPEG の APP11 JUMBF セグメント、PNG の caBX チャンク、WebP の C2PA/JUMB チャンク、および XMP 参照（GIF の XMP を含む）に格納されます。PixelWash はこれらを検出し、再エンコードせずに該当セグメント／チャンクだけを除去します。',
      },
    },
    ko: {
      title: 'C2PA 메타데이터 및 콘텐츠 자격증명 로컬 무손실 제거 — PixelWash',
      description: 'JPEG, PNG, WebP, GIF 이미지의 C2PA 콘텐츠 자격증명(APP11 JUMBF, caBX, C2PA/JUMB, XMP 참조)을 브라우저에서 무손실로 검사하고 제거합니다.',
      h1: 'C2PA 메타데이터 및 콘텐츠 자격증명 제거',
      intro: 'JPEG, PNG, WebP, GIF 이미지의 C2PA JUMBF 매니페스트와 XMP 참조를 감지하고 픽셀 데이터를 건드리지 않고 브라우저에서 바이트 단위로 제거하세요.',
      faq1: {
        q: 'C2PA 콘텐츠 자격증명은 어디에 저장되며 PixelWash가 어떻게 제거하나요?',
        a: 'C2PA 매니페스트는 JPEG APP11 JUMBF 세그먼트, PNG caBX 청크, WebP C2PA/JUMB 청크 및 XMP 참조(GIF XMP 포함)에 저장됩니다. PixelWash는 이를 감지해 이미지를 재인코딩하지 않고 해당 메타데이터 세그먼트/청크만 정확히 제거합니다.',
      },
    },
    es: {
      title: 'Eliminar metadatos C2PA y Content Credentials localmente — PixelWash',
      description: 'Inspecciona y elimina credenciales C2PA (cajas JUMBF APP11, caBX, bloques C2PA/JUMB y referencias XMP) de imágenes JPEG, PNG, WebP y GIF sin pérdida.',
      h1: 'Eliminar metadatos C2PA y Content Credentials',
      intro: 'Detecta manifiestos C2PA JUMBF y referencias XMP en imágenes JPEG, PNG, WebP y GIF y elimínalos byte a byte en tu navegador sin tocar los píxeles.',
      faq1: {
        q: '¿Dónde se almacenan las credenciales C2PA y cómo las elimina PixelWash?',
        a: 'Los manifiestos C2PA se incrustan en segmentos JPEG APP11 JUMBF, bloques PNG caBX, bloques WebP C2PA/JUMB y referencias XMP (incluido GIF). PixelWash detecta estas estructuras y elimina esos segmentos o bloques sin recodificar la imagen.',
      },
    },
    fr: {
      title: 'Supprimer les métadonnées C2PA et Content Credentials en local — PixelWash',
      description: 'Inspectez et supprimez les identifiants C2PA (segments JUMBF APP11, caBX, blocs C2PA/JUMB, références XMP) des images JPEG, PNG, WebP et GIF sans perte.',
      h1: 'Supprimer les métadonnées C2PA et Content Credentials',
      intro: 'Détectez les manifestes C2PA JUMBF et références XMP dans vos images JPEG, PNG, WebP et GIF, puis retirez-les octet par octet dans votre navigateur sans toucher aux pixels.',
      faq1: {
        q: 'Où sont stockés les identifiants C2PA et comment PixelWash les retire-t-il ?',
        a: 'Les manifestes C2PA sont intégrés dans les segments JPEG APP11 JUMBF, les blocs PNG caBX, les blocs WebP C2PA/JUMB et les références XMP (y compris dans les GIF). PixelWash détecte ces structures et supprime uniquement ces segments ou blocs sans réencoder l’image.',
      },
    },
    de: {
      title: 'C2PA-Metadaten & Content Credentials lokal entfernen — PixelWash',
      description: 'Erkennen und entfernen Sie C2PA-Nachweise (APP11 JUMBF, caBX, WebP C2PA/JUMB, XMP-Verweise) aus JPEG-, PNG-, WebP- und GIF-Bildern lokal und verlustfrei.',
      h1: 'C2PA-Metadaten & Content Credentials entfernen',
      intro: 'Finden Sie C2PA-JUMBF-Manifeste und XMP-Verweise in JPEG-, PNG-, WebP- und GIF-Bildern und entfernen Sie sie Byte für Byte im Browser ohne Pixel-Neukodierung.',
      faq1: {
        q: 'Wo werden C2PA Content Credentials gespeichert und wie entfernt PixelWash sie?',
        a: 'C2PA-Manifeste liegen in JPEG-APP11-JUMBF-Segmenten, PNG-caBX-Chunks, WebP-C2PA/JUMB-Chunks und XMP-Verweisen (auch in GIF). PixelWash erkennt diese Strukturen und entfernt gezielt diese Metadaten-Segmente bzw. Chunks ohne Neukodierung.',
      },
    },
    pt: {
      title: 'Remover metadados C2PA e Content Credentials localmente — PixelWash',
      description: 'Inspecione e remova credenciais C2PA (APP11 JUMBF, caBX, blocos C2PA/JUMB e referências XMP) de imagens JPEG, PNG, WebP e GIF localmente e sem perda.',
      h1: 'Remover metadados C2PA e Content Credentials',
      intro: 'Detecte manifestos C2PA JUMBF e referências XMP em imagens JPEG, PNG, WebP e GIF e remova-os byte a byte no navegador sem alterar os pixels.',
      faq1: {
        q: 'Onde ficam armazenadas as credenciais C2PA e como o PixelWash as remove?',
        a: 'Os manifestos C2PA são gravados em segmentos JPEG APP11 JUMBF, blocos PNG caBX, blocos WebP C2PA/JUMB e referências XMP (incluindo GIF). O PixelWash detecta essas estruturas e descarta apenas esses segmentos ou blocos sem recodificar a imagem.',
      },
    },
    it: {
      title: 'Rimuovi metadati C2PA e Content Credentials in locale — PixelWash',
      description: 'Ispeziona e rimuovi le credenziali C2PA (APP11 JUMBF, caBX, chunk C2PA/JUMB, riferimenti XMP) da immagini JPEG, PNG, WebP e GIF in locale e senza perdita.',
      h1: 'Rimuovi metadati C2PA e Content Credentials',
      intro: 'Rileva i manifesti C2PA JUMBF e i riferimenti XMP in immagini JPEG, PNG, WebP e GIF e rimuovili byte per byte nel browser senza toccare i dati dei pixel.',
      faq1: {
        q: 'Dove vengono salvate le credenziali C2PA e come le rimuove PixelWash?',
        a: 'I manifesti C2PA si trovano nei segmenti JPEG APP11 JUMBF, nei chunk PNG caBX, nei chunk WebP C2PA/JUMB e nei riferimenti XMP (inclusi i GIF). PixelWash individua queste strutture e rimuove solo quei segmenti o chunk senza ricodificare l’immagine.',
      },
    },
    ru: {
      title: 'Удалить метаданные C2PA и Content Credentials локально — PixelWash',
      description: 'Проверяйте и удаляйте удостоверения C2PA (APP11 JUMBF, caBX, чанки C2PA/JUMB, ссылки XMP) из JPEG, PNG, WebP и GIF локально и без потерь.',
      h1: 'Удалить метаданные C2PA и Content Credentials',
      intro: 'Обнаруживайте манифесты C2PA JUMBF и упоминания в XMP внутри JPEG, PNG, WebP и GIF и удаляйте их побайтно прямо в браузере, не затрагивая пиксели.',
      faq1: {
        q: 'Где хранятся удостоверения C2PA и как PixelWash их удаляет?',
        a: 'Манифесты C2PA встраиваются в сегменты JPEG APP11 JUMBF, чанки PNG caBX, чанки WebP C2PA/JUMB и ссылки XMP (включая GIF). PixelWash находит эти структуры и удаляет соответствующие метаданные без перекодирования изображения.',
      },
    },
    ar: {
      title: 'إزالة بيانات C2PA واعتمادات المحتوى محليًا — PixelWash',
      description: 'افحص وأزل اعتمادات محتوى C2PA (مقاطع APP11 JUMBF وكتل caBX وC2PA/JUMB ومراجع XMP) من صور JPEG وPNG وWebP وGIF محليًا وبلا فقدان.',
      h1: 'إزالة بيانات C2PA واعتمادات المحتوى',
      intro: 'اكشف بيانات C2PA JUMBF ومراجع XMP في صور JPEG وPNG وWebP وGIF وأزلها بايتًا ببايت في متصفحك دون المساس ببيانات البكسل.',
      faq1: {
        q: 'أين تُخزَّن اعتمادات محتوى C2PA وكيف يزيلها PixelWash؟',
        a: 'تُضمَّن بيانات C2PA في مقاطع JPEG APP11 JUMBF وكتل PNG caBX وكتل WebP C2PA/JUMB ومراجع XMP (بما فيها GIF). يكتشف PixelWash هذه البنى ويحذف مقاطع أو كتل البيانات الوصفية فقط دون إعادة ترميز الصورة.',
      },
    },
    hi: {
      title: 'C2PA मेटाडेटा और कंटेंट क्रेडेंशियल लोकल हटाएँ — PixelWash',
      description: 'JPEG, PNG, WebP और GIF इमेज से C2PA कंटेंट क्रेडेंशियल (APP11 JUMBF, caBX, C2PA/JUMB चंक, XMP संदर्भ) ब्राउज़र में लोकल व लॉसलेस जाँचें और हटाएँ।',
      h1: 'C2PA मेटाडेटा और कंटेंट क्रेडेंशियल हटाएँ',
      intro: 'JPEG, PNG, WebP और GIF इमेज में मौजूद C2PA JUMBF मैनिफ़ेस्ट और XMP संदर्भ पहचानें और पिक्सेल डेटा को छुए बिना ब्राउज़र में बाइट-दर-बाइट हटाएँ।',
      faq1: {
        q: 'C2PA कंटेंट क्रेडेंशियल कहाँ संग्रहित होते हैं और PixelWash उन्हें कैसे हटाता है?',
        a: 'C2PA मैनिफ़ेस्ट JPEG के APP11 JUMBF सेगमेंट, PNG के caBX चंक, WebP के C2PA/JUMB चंक और XMP संदर्भों (GIF सहित) में रखे जाते हैं। PixelWash इन्हें पहचानकर इमेज को री-एनकोड किए बिना केवल वही मेटाडेटा सेगमेंट या चंक हटाता है।',
      },
    },
  }),

  makePage('remove-stable-diffusion-metadata', 'nav_remove_sd', {
    en: {
      title: 'Remove Stable Diffusion Metadata & Prompts Locally — PixelWash',
      description: 'Inspect and strip Stable Diffusion generation parameters, prompts, seeds, sampler settings, and EXIF/XMP from PNG, JPEG, WebP, and GIF images locally.',
      h1: 'Remove Stable Diffusion Metadata & Prompts',
      intro: 'See hidden Stable Diffusion "parameters" prompts, negative prompts, seeds, and sampler settings stored inside PNG chunks—and strip them losslessly in batch right on your device.',
      faq1: {
        q: 'How does PixelWash find and remove Stable Diffusion generation info?',
        a: 'Stable Diffusion tools (such as AUTOMATIC1111 and Forge) write prompts and sampler settings into PNG tEXt, iTXt, or zTXt chunks under the "parameters" keyword, or into JPEG/WebP EXIF/comment fields. PixelWash displays the detected prompt excerpt and strips all metadata chunks cleanly without re-encoding.',
      },
    },
    zh: {
      title: '本地无损清除 Stable Diffusion 提示词与元数据 — PixelWash',
      description: '在浏览器本地检查并批量无损清除 PNG、JPEG、WebP、GIF 中的 Stable Diffusion parameters 提示词、种子、采样器设置及 EXIF/XMP。',
      h1: '清除 Stable Diffusion 提示词与元数据',
      intro: '一键查看 PNG 块中隐藏的 Stable Diffusion "parameters" 正反向提示词、随机种子与采样参数，并在本机批量无损清除。',
      faq1: {
        q: 'PixelWash 如何识别并移除 Stable Diffusion 生成信息？',
        a: 'Stable Diffusion 工具（如 AUTOMATIC1111、Forge）会把提示词和采样参数写入 PNG 的 tEXt/iTXt/zTXt（关键字 parameters），或写入 JPEG/WebP 的 EXIF/注释字段。PixelWash 会展示检出的提示词摘录，并在不重编码的前提下彻底清除全部元数据块。',
      },
    },
    ja: {
      title: 'Stable Diffusion のプロンプト・メタデータをローカル削除 — PixelWash',
      description: 'PNG・JPEG・WebP・GIF 画像の Stable Diffusion parameters、プロンプト、シード値、サンプラー設定をブラウザ内で一括・無劣化削除。',
      h1: 'Stable Diffusion メタデータ・プロンプトを削除',
      intro: 'PNG チャンクに保存された Stable Diffusion の "parameters" プロンプトやシード値、サンプラー設定を端末内で確認し、画質そのまま一括削除します。',
      faq1: {
        q: 'PixelWash は Stable Diffusion の生成情報をどう検出・削除しますか？',
        a: 'AUTOMATIC1111 や Forge などのツールはプロンプトや設定を PNG の tEXt/iTXt/zTXt（キーワード parameters）や JPEG/WebP の EXIF・コメントに保存します。PixelWash は検出した抜粋を表示し、再エンコードなしでメタデータチャンクをすべて除去します。',
      },
    },
    ko: {
      title: 'Stable Diffusion 메타데이터 및 프롬프트 로컬 무손실 제거 — PixelWash',
      description: 'PNG, JPEG, WebP, GIF 이미지의 Stable Diffusion parameters, 프롬프트, 시드, 샘플러 설정을 브라우저에서 화질 손실 없이 일괄 제거합니다.',
      h1: 'Stable Diffusion 메타데이터 및 프롬프트 제거',
      intro: 'PNG 청크에 저장된 Stable Diffusion "parameters" 프롬프트, 네거티브 프롬프트, 시드, 샘플러 설정을 기기에서 확인하고 무손실로 일괄 제거하세요.',
      faq1: {
        q: 'PixelWash는 Stable Diffusion 생성 정보를 어떻게 찾고 제거하나요?',
        a: 'AUTOMATIC1111이나 Forge 같은 도구는 프롬프트와 샘플러 설정을 PNG의 tEXt/iTXt/zTXt("parameters" 키워드)나 JPEG/WebP의 EXIF/주석에 기록합니다. PixelWash는 감지된 프롬프트 일부를 보여주고 재인코딩 없이 모든 메타데이터 청크를 깔끔히 제거합니다.',
      },
    },
    es: {
      title: 'Eliminar metadatos y prompts de Stable Diffusion localmente — PixelWash',
      description: 'Inspecciona y elimina parámetros, prompts, semillas y ajustes de Stable Diffusion en imágenes PNG, JPEG, WebP y GIF sin pérdida desde tu navegador.',
      h1: 'Eliminar metadatos y prompts de Stable Diffusion',
      intro: 'Visualiza los prompts, prompts negativos, semillas y parámetros de Stable Diffusion guardados en bloques PNG y elimínalos por lotes sin pérdida en tu dispositivo.',
      faq1: {
        q: '¿Cómo encuentra y elimina PixelWash la información de Stable Diffusion?',
        a: 'Herramientas como AUTOMATIC1111 y Forge guardan los prompts en bloques PNG tEXt, iTXt o zTXt bajo la clave "parameters", o en campos EXIF/comentarios de JPEG y WebP. PixelWash muestra el extracto detectado y elimina todos los bloques de metadatos sin recodificar.',
      },
    },
    fr: {
      title: 'Supprimer les métadonnées et prompts Stable Diffusion en local — PixelWash',
      description: 'Inspectez et supprimez les paramètres, prompts, seeds et réglages Stable Diffusion des images PNG, JPEG, WebP et GIF en local et sans perte.',
      h1: 'Supprimer les métadonnées et prompts Stable Diffusion',
      intro: 'Affichez les prompts, seeds et paramètres Stable Diffusion enregistrés dans les blocs PNG, puis nettoyez vos lots d’images sans perte directement sur votre appareil.',
      faq1: {
        q: 'Comment PixelWash détecte-t-il et supprime-t-il les infos Stable Diffusion ?',
        a: 'Des outils comme AUTOMATIC1111 ou Forge écrivent les prompts dans les blocs PNG tEXt, iTXt ou zTXt sous le mot-clé « parameters », ou dans les champs EXIF/commentaires JPEG et WebP. PixelWash affiche l’extrait détecté et retire tous les blocs de métadonnées sans réencodage.',
      },
    },
    de: {
      title: 'Stable-Diffusion-Metadaten & Prompts lokal entfernen — PixelWash',
      description: 'Prüfen und entfernen Sie Stable-Diffusion-Parameter, Prompts, Seeds und Sampler-Daten aus PNG-, JPEG-, WebP- und GIF-Bildern lokal und verlustfrei.',
      h1: 'Stable-Diffusion-Metadaten & Prompts entfernen',
      intro: 'Sehen Sie versteckte Stable-Diffusion-„parameters“-Prompts, Seeds und Sampler-Einstellungen in PNG-Chunks und entfernen Sie sie verlustfrei im Stapel direkt auf Ihrem Gerät.',
      faq1: {
        q: 'Wie findet und entfernt PixelWash Stable-Diffusion-Generierungsdaten?',
        a: 'Tools wie AUTOMATIC1111 und Forge speichern Prompts in PNG-tEXt-, iTXt- oder zTXt-Chunks unter dem Schlüsselwort „parameters“ oder in JPEG-/WebP-EXIF- und Kommentarfeldern. PixelWash zeigt den gefundenen Auszug an und entfernt alle Metadaten-Chunks ohne Neukodierung.',
      },
    },
    pt: {
      title: 'Remover metadados e prompts do Stable Diffusion localmente — PixelWash',
      description: 'Inspecione e remova parâmetros, prompts, seeds e configurações do Stable Diffusion de imagens PNG, JPEG, WebP e GIF no navegador, sem perda.',
      h1: 'Remover metadados e prompts do Stable Diffusion',
      intro: 'Veja prompts, seeds e parâmetros ocultos do Stable Diffusion salvos em blocos PNG e remova tudo em lote sem perda diretamente no seu dispositivo.',
      faq1: {
        q: 'Como o PixelWash encontra e remove dados de geração do Stable Diffusion?',
        a: 'Ferramentas como AUTOMATIC1111 e Forge gravam prompts em blocos PNG tEXt, iTXt ou zTXt com a chave "parameters", ou em campos EXIF/comentários de JPEG e WebP. O PixelWash exibe o trecho detectado e remove todos os blocos de metadados sem recodificar.',
      },
    },
    it: {
      title: 'Rimuovi metadati e prompt Stable Diffusion in locale — PixelWash',
      description: 'Ispeziona e rimuovi parametri, prompt, seed e impostazioni Stable Diffusion da immagini PNG, JPEG, WebP e GIF localmente e senza perdita.',
      h1: 'Rimuovi metadati e prompt Stable Diffusion',
      intro: 'Controlla prompt, prompt negativi, seed e impostazioni Stable Diffusion salvati nei chunk PNG ed eliminali in batch senza perdita direttamente sul tuo dispositivo.',
      faq1: {
        q: 'Come rileva e rimuove PixelWash i dati di generazione Stable Diffusion?',
        a: 'Strumenti come AUTOMATIC1111 e Forge salvano i prompt nei chunk PNG tEXt, iTXt o zTXt sotto la chiave "parameters", oppure nei campi EXIF/commenti di JPEG e WebP. PixelWash mostra l’estratto rilevato e rimuove tutti i chunk di metadati senza ricodificare.',
      },
    },
    ru: {
      title: 'Удалить метаданные и промпты Stable Diffusion локально — PixelWash',
      description: 'Проверяйте и удаляйте параметры генерации, промпты, сиды и настройки Stable Diffusion из PNG, JPEG, WebP и GIF локально и без потерь.',
      h1: 'Удалить метаданные и промпты Stable Diffusion',
      intro: 'Просмотрите скрытые промпты, сиды и параметры Stable Diffusion в чанках PNG и удалите их пакетом без потери качества прямо на вашем устройстве.',
      faq1: {
        q: 'Как PixelWash находит и удаляет данные генерации Stable Diffusion?',
        a: 'Инструменты вроде AUTOMATIC1111 и Forge записывают промпты и настройки сэмплера в чанки PNG tEXt, iTXt или zTXt с ключом "parameters", либо в поля EXIF/комментариев JPEG и WebP. PixelWash показывает найденный фрагмент и удаляет все метаданные без перекодирования.',
      },
    },
    ar: {
      title: 'إزالة بيانات وموجّهات Stable Diffusion محليًا — PixelWash',
      description: 'افحص وأزل معاملات التوليد والموجّهات والبذور وإعدادات Stable Diffusion من صور PNG وJPEG وWebP وGIF محليًا وبلا فقدان.',
      h1: 'إزالة بيانات وموجّهات Stable Diffusion',
      intro: 'اعرض موجّهات Stable Diffusion وإعدادات التوليد المخفية داخل كتل PNG وأزلها دفعة واحدة وبلا فقدان على جهازك مباشرة.',
      faq1: {
        q: 'كيف يكتشف PixelWash بيانات توليد Stable Diffusion ويزيلها؟',
        a: 'تحفظ أدوات مثل AUTOMATIC1111 وForge الموجّهات والإعدادات داخل كتل PNG من نوع tEXt أو iTXt أو zTXt تحت الكلمة المفتاحية "parameters"، أو في حقول EXIF والتعليقات في JPEG وWebP. يعرض PixelWash مقتطفًا مما تم رصده ويزيل جميع كتل البيانات الوصفية دون إعادة ترميز.',
      },
    },
    hi: {
      title: 'Stable Diffusion मेटाडेटा और प्रॉम्प्ट लोकल हटाएँ — PixelWash',
      description: 'PNG, JPEG, WebP और GIF इमेज से Stable Diffusion parameters, प्रॉम्प्ट, सीड और सैंपलर सेटिंग्स बिना गुणवत्ता खोए ब्राउज़र में लोकल हटाएँ।',
      h1: 'Stable Diffusion मेटाडेटा और प्रॉम्प्ट हटाएँ',
      intro: 'PNG चंक में छिपे Stable Diffusion "parameters" प्रॉम्प्ट, सीड और सैंपलर सेटिंग्स देखें और अपने डिवाइस पर ही बैच में लॉसलेस हटाएँ।',
      faq1: {
        q: 'PixelWash Stable Diffusion की जनरेशन जानकारी कैसे ढूँढ़ता और हटाता है?',
        a: 'AUTOMATIC1111 और Forge जैसे टूल प्रॉम्प्ट व सेटिंग्स को PNG के tEXt, iTXt या zTXt चंक में "parameters" कीवर्ड के तहत या JPEG/WebP के EXIF/कमेंट में लिखते हैं। PixelWash पहचाना गया अंश दिखाता है और बिना री-एनकोड किए सभी मेटाडेटा चंक हटा देता है।',
      },
    },
  }),

  makePage('remove-comfyui-workflow', 'nav_remove_comfyui', {
    en: {
      title: 'Remove ComfyUI Workflow & Prompt JSON Locally — PixelWash',
      description: 'Inspect and strip embedded ComfyUI workflow and prompt JSON graphs from PNG images (plus EXIF/XMP in JPEG, WebP, GIF) locally and losslessly.',
      h1: 'Remove ComfyUI Workflow & Prompt Metadata',
      intro: 'Check whether your generated PNGs embed full ComfyUI node graphs ("workflow" and "prompt" JSON chunks) and strip them losslessly in your browser before sharing.',
      faq1: {
        q: 'How does PixelWash detect and remove ComfyUI workflow JSON?',
        a: 'ComfyUI embeds the node graph and prompt JSON inside PNG tEXt, iTXt, or zTXt chunks keyed as "workflow" and "prompt". PixelWash inspects those chunks, reports detected ComfyUI nodes, and drops the text/metadata chunks while preserving IHDR, IDAT, and color chunks verbatim.',
      },
    },
    zh: {
      title: '本地无损清除 ComfyUI 工作流与节点 JSON — PixelWash',
      description: '在浏览器本地检查并无损清除 PNG 图片中内嵌的 ComfyUI workflow 与 prompt 节点图 JSON（同时支持 JPEG、WebP、GIF 元数据清理）。',
      h1: '清除 ComfyUI 工作流与 Prompt 元数据',
      intro: '分享作品前，检查 PNG 是否内嵌了完整的 ComfyUI 节点图（workflow 与 prompt JSON 块），并在浏览器中一键无损移除。',
      faq1: {
        q: 'PixelWash 如何检测并移除 ComfyUI 工作流 JSON？',
        a: 'ComfyUI 会将节点图和提示词 JSON 写入 PNG 的 tEXt、iTXt 或 zTXt 块（关键字为 workflow 和 prompt）。PixelWash 会解析并提示检出的 ComfyUI 节点，然后直接移除文本与元数据块，原样保留 IHDR、IDAT 与色彩块。',
      },
    },
    ja: {
      title: 'ComfyUI ワークフロー・Prompt JSON をローカル削除 — PixelWash',
      description: 'PNG 画像に埋め込まれた ComfyUI の workflow・prompt JSON ノードグラフをブラウザ内で無劣化検出・削除（JPEG・WebP・GIF にも対応）。',
      h1: 'ComfyUI ワークフロー・メタデータを削除',
      intro: '生成した PNG に ComfyUI のノードグラフ（workflow / prompt JSON チャンク）が埋め込まれていないか確認し、公開前にブラウザ内で無劣化削除します。',
      faq1: {
        q: 'PixelWash は ComfyUI ワークフロー JSON をどう検出・削除しますか？',
        a: 'ComfyUI はノードグラフとプロンプト JSON を PNG の tEXt・iTXt・zTXt チャンク（キーワード workflow / prompt）に埋め込みます。PixelWash はそれらを検出・表示し、IHDR・IDAT・色情報チャンクをそのまま保ったままテキスト／メタデータチャンクを除去します。',
      },
    },
    ko: {
      title: 'ComfyUI 워크플로 및 Prompt JSON 로컬 무손실 제거 — PixelWash',
      description: 'PNG 이미지에 내장된 ComfyUI workflow와 prompt JSON 노드 그래프를 브라우저에서 무손실로 검사하고 제거합니다(JPEG, WebP, GIF 지원).',
      h1: 'ComfyUI 워크플로 및 프롬프트 메타데이터 제거',
      intro: '생성한 PNG에 전체 ComfyUI 노드 그래프("workflow", "prompt" JSON 청크)가 들어 있는지 확인하고 공유 전에 브라우저에서 무손실로 제거하세요.',
      faq1: {
        q: 'PixelWash는 ComfyUI 워크플로 JSON을 어떻게 감지하고 제거하나요?',
        a: 'ComfyUI는 노드 그래프와 프롬프트 JSON을 PNG의 tEXt, iTXt, zTXt 청크("workflow", "prompt" 키)에 저장합니다. PixelWash는 이를 검사해 감지된 ComfyUI 노드를 표시하고 IHDR, IDAT 및 색상 청크는 그대로 유지한 채 텍스트/메타데이터 청크를 제거합니다.',
      },
    },
    es: {
      title: 'Eliminar flujo de trabajo (workflow) de ComfyUI localmente — PixelWash',
      description: 'Inspecciona y elimina grafos JSON de workflow y prompt de ComfyUI incrustados en PNG (y metadatos de JPEG, WebP y GIF) en tu navegador sin pérdida.',
      h1: 'Eliminar workflow y metadatos de ComfyUI',
      intro: 'Comprueba si tus PNG incrustan grafos completos de nodos de ComfyUI (bloques JSON "workflow" y "prompt") y elimínalos sin pérdida en el navegador antes de compartir.',
      faq1: {
        q: '¿Cómo detecta y elimina PixelWash el JSON del workflow de ComfyUI?',
        a: 'ComfyUI guarda el grafo de nodos y el prompt JSON dentro de bloques PNG tEXt, iTXt o zTXt con las claves "workflow" y "prompt". PixelWash inspecciona esos bloques, informa de los nodos detectados y elimina los bloques de texto y metadatos conservando IHDR, IDAT y los datos de color intactos.',
      },
    },
    fr: {
      title: 'Supprimer le workflow et prompt JSON ComfyUI en local — PixelWash',
      description: 'Inspectez et supprimez les graphes JSON workflow et prompt de ComfyUI intégrés dans les PNG (ainsi que les métadonnées JPEG, WebP et GIF) sans perte.',
      h1: 'Supprimer le workflow et les métadonnées ComfyUI',
      intro: 'Vérifiez si vos PNG contiennent des graphes complets de nœuds ComfyUI (blocs JSON « workflow » et « prompt ») et supprimez-les sans perte dans votre navigateur avant partage.',
      faq1: {
        q: 'Comment PixelWash détecte-t-il et supprime-t-il le JSON de workflow ComfyUI ?',
        a: 'ComfyUI intègre le graphe de nœuds et le prompt JSON dans les blocs PNG tEXt, iTXt ou zTXt sous les clés « workflow » et « prompt ». PixelWash détecte ces blocs et supprime les blocs texte et métadonnées tout en conservant IHDR, IDAT et les profils couleur intacts.',
      },
    },
    de: {
      title: 'ComfyUI-Workflow & Prompt-JSON lokal entfernen — PixelWash',
      description: 'Erkennen und entfernen Sie eingebettete ComfyUI-Workflow- und Prompt-JSON-Graphen aus PNG-Bildern (sowie Metadaten aus JPEG, WebP, GIF) lokal und verlustfrei.',
      h1: 'ComfyUI-Workflow & Prompt-Metadaten entfernen',
      intro: 'Prüfen Sie vor dem Teilen, ob Ihre PNGs vollständige ComfyUI-Node-Graphen („workflow“- und „prompt“-JSON-Chunks) enthalten, und entfernen Sie sie verlustfrei im Browser.',
      faq1: {
        q: 'Wie erkennt und entfernt PixelWash ComfyUI-Workflow-JSON?',
        a: 'ComfyUI speichert den Node-Graphen und das Prompt-JSON in PNG-tEXt-, iTXt- oder zTXt-Chunks unter den Schlüsseln „workflow“ und „prompt“. PixelWash meldet erkannte ComfyUI-Nodes und entfernt die Text-/Metadaten-Chunks, während IHDR, IDAT und Farb-Chunks unverändert bleiben.',
      },
    },
    pt: {
      title: 'Remover workflow e JSON de prompt do ComfyUI localmente — PixelWash',
      description: 'Inspecione e remova grafos JSON de workflow e prompt do ComfyUI embutidos em PNG (e metadados em JPEG, WebP e GIF) localmente e sem perda.',
      h1: 'Remover workflow e metadados do ComfyUI',
      intro: 'Verifique se seus PNGs embutem grafos completos de nós do ComfyUI (blocos JSON "workflow" e "prompt") e remova-os sem perda no navegador antes de compartilhar.',
      faq1: {
        q: 'Como o PixelWash detecta e remove o JSON de workflow do ComfyUI?',
        a: 'O ComfyUI grava o grafo de nós e o prompt JSON em blocos PNG tEXt, iTXt ou zTXt com as chaves "workflow" e "prompt". O PixelWash inspeciona esses blocos, indica os nós detectados e remove os blocos de texto e metadados preservando IHDR, IDAT e dados de cor intactos.',
      },
    },
    it: {
      title: 'Rimuovi workflow e prompt JSON di ComfyUI in locale — PixelWash',
      description: 'Ispeziona e rimuovi i grafi JSON workflow e prompt di ComfyUI incorporati nei PNG (oltre ai metadati di JPEG, WebP e GIF) localmente e senza perdita.',
      h1: 'Rimuovi workflow e metadati di ComfyUI',
      intro: 'Controlla se i tuoi PNG incorporano grafi completi di nodi ComfyUI (chunk JSON "workflow" e "prompt") e rimuovili senza perdita nel browser prima di condividerli.',
      faq1: {
        q: 'Come rileva e rimuove PixelWash il JSON del workflow ComfyUI?',
        a: 'ComfyUI inserisce il grafo dei nodi e il prompt JSON nei chunk PNG tEXt, iTXt o zTXt con le chiavi "workflow" e "prompt". PixelWash li rileva e rimuove i chunk di testo e metadati mantenendo intatti IHDR, IDAT e i chunk di colore.',
      },
    },
    ru: {
      title: 'Удалить рабочий процесс ComfyUI и Prompt JSON локально — PixelWash',
      description: 'Проверяйте и удаляйте встроенные графы ComfyUI workflow и prompt JSON из PNG (а также метаданные JPEG, WebP и GIF) локально и без потерь.',
      h1: 'Удалить рабочий процесс ComfyUI и метаданные',
      intro: 'Проверьте, содержат ли ваши PNG полный граф узлов ComfyUI (чанки JSON «workflow» и «prompt»), и удалите их без потерь прямо в браузере перед публикацией.',
      faq1: {
        q: 'Как PixelWash находит и удаляет JSON рабочего процесса ComfyUI?',
        a: 'ComfyUI записывает граф узлов и prompt JSON в чанки PNG tEXt, iTXt или zTXt с ключами «workflow» и «prompt». PixelWash обнаруживает эти чанки и удаляет текстовые и метаданные, оставляя IHDR, IDAT и цветовые чанки без изменений.',
      },
    },
    ar: {
      title: 'إزالة سير عمل ComfyUI وبيانات Prompt JSON محليًا — PixelWash',
      description: 'افحص وأزل مخططات عقد ComfyUI (workflow وprompt JSON) المضمّنة في صور PNG، إضافةً إلى بيانات JPEG وWebP وGIF، محليًا وبلا فقدان.',
      h1: 'إزالة سير عمل ComfyUI والبيانات الوصفية',
      intro: 'تحقّق مما إذا كانت صور PNG تحتوي على مخططات عقد ComfyUI الكاملة (كتل JSON مثل workflow وprompt) وأزلها بلا فقدان في متصفحك قبل المشاركة.',
      faq1: {
        q: 'كيف يكتشف PixelWash ملف JSON لسير عمل ComfyUI ويزيله؟',
        a: 'يدمج ComfyUI مخطط العقد وبيانات prompt JSON داخل كتل PNG من نوع tEXt أو iTXt أو zTXt تحت المفتاحين "workflow" و"prompt". يكتشف PixelWash هذه الكتل ويزيل كتل النص والبيانات الوصفية مع إبقاء IHDR وIDAT وكتل الألوان كما هي.',
      },
    },
    hi: {
      title: 'ComfyUI वर्कफ़्लो और Prompt JSON लोकल हटाएँ — PixelWash',
      description: 'PNG इमेज में छिपे ComfyUI workflow और prompt JSON नोड ग्राफ़ (तथा JPEG, WebP, GIF मेटाडेटा) ब्राउज़र में लोकल व लॉसलेस जाँचें और हटाएँ।',
      h1: 'ComfyUI वर्कफ़्लो और प्रॉम्प्ट मेटाडेटा हटाएँ',
      intro: 'शेयर करने से पहले जाँचें कि आपके PNG में पूरा ComfyUI नोड ग्राफ़ ("workflow" और "prompt" JSON चंक) तो नहीं जुड़ा है, और ब्राउज़र में लॉसलेस हटाएँ।',
      faq1: {
        q: 'PixelWash ComfyUI वर्कफ़्लो JSON कैसे पहचानता और हटाता है?',
        a: 'ComfyUI नोड ग्राफ़ और प्रॉम्प्ट JSON को PNG के tEXt, iTXt या zTXt चंक में "workflow" और "prompt" कुंजी के साथ सेव करता है। PixelWash इन्हें पहचानता है और IHDR, IDAT व रंग चंक को बिना बदले टेक्स्ट/मेटाडेटा चंक हटा देता है।',
      },
    },
  }),

  makePage('png-metadata-remover', 'nav_png_remover', {
    en: {
      title: 'PNG Metadata Remover — Strip tEXt, iTXt, zTXt, eXIf & caBX Locally — PixelWash',
      description: 'Inspect and remove PNG metadata chunks (tEXt, iTXt, zTXt, eXIf, caBX C2PA, tIME) including AI prompts locally in your browser. 100% lossless byte-level cleaning.',
      h1: 'PNG Metadata Remover',
      intro: 'Inspect and strip PNG metadata chunks—including Stable Diffusion parameters, ComfyUI workflows, EXIF, C2PA caBX, and timestamps—while keeping pixel data and CRCs intact.',
      faq1: {
        q: 'Which PNG chunks are removed and which are kept?',
        a: 'PixelWash removes tEXt, iTXt, zTXt, eXIf, caBX (C2PA), and tIME chunks. Essential image and color chunks—including IHDR, PLTE, IDAT, color/ICC chunks, and IEND—are copied verbatim byte-for-byte with valid CRCs.',
      },
    },
    zh: {
      title: 'PNG 元数据清除器 — 本地无损移除 tEXt、iTXt、zTXt、eXIf 与 caBX — PixelWash',
      description: '在浏览器本地检查并无损清除 PNG 元数据块（tEXt、iTXt、zTXt、eXIf、caBX C2PA、tIME），包含 AI 提示词与工作流，逐字节无损。',
      h1: 'PNG 元数据清除器',
      intro: '检查并移除 PNG 元数据块（含 Stable Diffusion 提示词、ComfyUI 工作流、EXIF、C2PA caBX 与时间戳），同时原样保留像素数据与 CRC 校验。',
      faq1: {
        q: '会移除哪些 PNG 数据块？会保留哪些？',
        a: 'PixelWash 会移除 tEXt、iTXt、zTXt、eXIf、caBX（C2PA）与 tIME 块；IHDR、PLTE、IDAT、色彩/ICC 块与 IEND 等核心图像块会逐字节原样保留且 CRC 校验保持有效。',
      },
    },
    ja: {
      title: 'PNG メタデータ削除ツール — tEXt・iTXt・zTXt・eXIf・caBX を無劣化除去 — PixelWash',
      description: 'PNG のメタデータチャンク（tEXt、iTXt、zTXt、eXIf、caBX C2PA、tIME）や AI プロンプトをブラウザ内でローカル・無劣化削除。',
      h1: 'PNG メタデータ削除ツール',
      intro: 'Stable Diffusion の parameters、ComfyUI ワークフロー、EXIF、C2PA caBX、タイムスタンプなどの PNG メタデータチャンクを検査し、ピクセルデータと CRC を保ったまま除去します。',
      faq1: {
        q: 'どの PNG チャンクが削除され、どれが保持されますか？',
        a: 'tEXt、iTXt、zTXt、eXIf、caBX（C2PA）、tIME チャンクを削除します。IHDR、PLTE、IDAT、色／ICC チャンク、IEND などの画像本体チャンクは有効な CRC のままバイト単位で保持されます。',
      },
    },
    ko: {
      title: 'PNG 메타데이터 제거기 — tEXt, iTXt, zTXt, eXIf, caBX 로컬 제거 — PixelWash',
      description: 'AI 프롬프트를 포함한 PNG 메타데이터 청크(tEXt, iTXt, zTXt, eXIf, caBX C2PA, tIME)를 브라우저에서 바이트 단위 무손실로 검사하고 제거합니다.',
      h1: 'PNG 메타데이터 제거기',
      intro: 'Stable Diffusion parameters, ComfyUI 워크플로, EXIF, C2PA caBX, 타임스탬프 등 PNG 메타데이터 청크를 확인하고 픽셀 데이터와 CRC를 그대로 유지한 채 제거하세요.',
      faq1: {
        q: '어떤 PNG 청크가 제거되고 어떤 청크가 유지되나요?',
        a: 'PixelWash는 tEXt, iTXt, zTXt, eXIf, caBX(C2PA), tIME 청크를 제거합니다. IHDR, PLTE, IDAT, 색상/ICC 청크, IEND 등 필수 이미지 청크는 유효한 CRC와 함께 바이트 단위로 그대로 복사됩니다.',
      },
    },
    es: {
      title: 'Eliminador de metadatos PNG — Borra tEXt, iTXt, zTXt, eXIf y caBX — PixelWash',
      description: 'Inspecciona y elimina bloques de metadatos PNG (tEXt, iTXt, zTXt, eXIf, caBX C2PA, tIME), incluidos prompts de IA, en tu navegador sin pérdida.',
      h1: 'Eliminador de metadatos PNG',
      intro: 'Inspecciona y elimina bloques de metadatos PNG —incluidos parámetros de Stable Diffusion, flujos de ComfyUI, EXIF, C2PA caBX y marcas de tiempo— manteniendo intactos los píxeles y los CRC.',
      faq1: {
        q: '¿Qué bloques PNG se eliminan y cuáles se conservan?',
        a: 'PixelWash elimina los bloques tEXt, iTXt, zTXt, eXIf, caBX (C2PA) y tIME. Los bloques esenciales de imagen y color —como IHDR, PLTE, IDAT, perfiles ICC e IEND— se copian byte a byte con sus CRC válidos.',
      },
    },
    fr: {
      title: 'Supprimer les métadonnées PNG — tEXt, iTXt, zTXt, eXIf et caBX — PixelWash',
      description: 'Inspectez et supprimez les blocs de métadonnées PNG (tEXt, iTXt, zTXt, eXIf, caBX C2PA, tIME), y compris les prompts IA, en local et sans perte.',
      h1: 'Supprimer les métadonnées PNG',
      intro: 'Inspectez et supprimez les blocs de métadonnées PNG — paramètres Stable Diffusion, workflows ComfyUI, EXIF, C2PA caBX et horodatages — tout en gardant pixels et CRC intacts.',
      faq1: {
        q: 'Quels blocs PNG sont supprimés et lesquels sont conservés ?',
        a: 'PixelWash supprime les blocs tEXt, iTXt, zTXt, eXIf, caBX (C2PA) et tIME. Les blocs essentiels d’image et de couleur — IHDR, PLTE, IDAT, blocs couleur/ICC et IEND — sont copiés octet par octet avec des CRC valides.',
      },
    },
    de: {
      title: 'PNG-Metadaten entfernen — tEXt, iTXt, zTXt, eXIf & caBX lokal — PixelWash',
      description: 'Prüfen und entfernen Sie PNG-Metadaten-Chunks (tEXt, iTXt, zTXt, eXIf, caBX C2PA, tIME) inklusive KI-Prompts lokal und verlustfrei im Browser.',
      h1: 'PNG-Metadaten entfernen',
      intro: 'Prüfen und entfernen Sie PNG-Metadaten-Chunks — darunter Stable-Diffusion-Parameter, ComfyUI-Workflows, EXIF, C2PA caBX und Zeitstempel — bei unveränderten Pixeldaten und gültigen CRCs.',
      faq1: {
        q: 'Welche PNG-Chunks werden entfernt und welche bleiben erhalten?',
        a: 'PixelWash entfernt tEXt, iTXt, zTXt, eXIf, caBX (C2PA) und tIME. Wesentliche Bild- und Farb-Chunks — IHDR, PLTE, IDAT, Farb-/ICC-Chunks und IEND — werden Byte für Byte mit gültigen CRCs übernommen.',
      },
    },
    pt: {
      title: 'Removedor de metadados PNG — Limpe tEXt, iTXt, zTXt, eXIf e caBX — PixelWash',
      description: 'Inspecione e remova blocos de metadados PNG (tEXt, iTXt, zTXt, eXIf, caBX C2PA, tIME), incluindo prompts de IA, localmente e sem perda no navegador.',
      h1: 'Removedor de metadados PNG',
      intro: 'Inspecione e remova blocos de metadados PNG — incluindo parâmetros do Stable Diffusion, fluxos do ComfyUI, EXIF, C2PA caBX e carimbos de data — preservando pixels e CRCs intactos.',
      faq1: {
        q: 'Quais blocos PNG são removidos e quais são mantidos?',
        a: 'O PixelWash remove os blocos tEXt, iTXt, zTXt, eXIf, caBX (C2PA) e tIME. Blocos essenciais de imagem e cor — IHDR, PLTE, IDAT, blocos de cor/ICC e IEND — são copiados byte a byte com CRCs válidos.',
      },
    },
    it: {
      title: 'Rimozione metadati PNG — Rimuovi tEXt, iTXt, zTXt, eXIf e caBX — PixelWash',
      description: 'Ispeziona e rimuovi i chunk di metadati PNG (tEXt, iTXt, zTXt, eXIf, caBX C2PA, tIME), inclusi i prompt IA, in locale nel browser senza perdita.',
      h1: 'Rimozione metadati PNG',
      intro: 'Ispeziona e rimuovi i chunk di metadati PNG — inclusi parametri Stable Diffusion, workflow ComfyUI, EXIF, C2PA caBX e timestamp — mantenendo intatti pixel e CRC.',
      faq1: {
        q: 'Quali chunk PNG vengono rimossi e quali mantenuti?',
        a: 'PixelWash rimuove i chunk tEXt, iTXt, zTXt, eXIf, caBX (C2PA) e tIME. I chunk essenziali dell’immagine e del colore — IHDR, PLTE, IDAT, chunk colore/ICC e IEND — vengono copiati byte per byte con CRC validi.',
      },
    },
    ru: {
      title: 'Удаление метаданных PNG — tEXt, iTXt, zTXt, eXIf и caBX локально — PixelWash',
      description: 'Проверяйте и удаляйте чанки метаданных PNG (tEXt, iTXt, zTXt, eXIf, caBX C2PA, tIME), включая ИИ-промпты, локально и без потерь в браузере.',
      h1: 'Удаление метаданных PNG',
      intro: 'Проверьте и удалите чанки метаданных PNG — параметры Stable Diffusion, рабочие процессы ComfyUI, EXIF, C2PA caBX и метки времени — сохранив пиксели и контрольные суммы CRC.',
      faq1: {
        q: 'Какие чанки PNG удаляются, а какие сохраняются?',
        a: 'PixelWash удаляет чанки tEXt, iTXt, zTXt, eXIf, caBX (C2PA) и tIME. Основные чанки изображения и цвета — IHDR, PLTE, IDAT, цветовые/ICC-чанки и IEND — копируются побайтно с сохранением корректных CRC.',
      },
    },
    ar: {
      title: 'إزالة بيانات PNG الوصفية — حذف tEXt وiTXt وzTXt وeXIf وcaBX محليًا — PixelWash',
      description: 'افحص وأزل كتل البيانات الوصفية في PNG (tEXt وiTXt وzTXt وeXIf وcaBX C2PA وtIME) بما فيها موجّهات الذكاء الاصطناعي محليًا وبلا فقدان.',
      h1: 'إزالة بيانات PNG الوصفية',
      intro: 'افحص وأزل كتل البيانات الوصفية في PNG — بما فيها معاملات Stable Diffusion وسير عمل ComfyUI وEXIF وC2PA caBX والطوابع الزمنية — مع إبقاء بيانات البكسل وCRC سليمة.',
      faq1: {
        q: 'ما كتل PNG التي تُزال وما الكتل التي تُحفظ؟',
        a: 'يزيل PixelWash كتل tEXt وiTXt وzTXt وeXIf وcaBX (C2PA) وtIME. أما كتل الصورة والألوان الأساسية — مثل IHDR وPLTE وIDAT وكتل الألوان/ICC وIEND — فتُنسخ بايتًا ببايت مع بقاء قيم CRC صالحة.',
      },
    },
    hi: {
      title: 'PNG मेटाडेटा रिमूवर — tEXt, iTXt, zTXt, eXIf और caBX लोकल हटाएँ — PixelWash',
      description: 'AI प्रॉम्प्ट सहित PNG मेटाडेटा चंक (tEXt, iTXt, zTXt, eXIf, caBX C2PA, tIME) ब्राउज़र में लोकल व 100% लॉसलेस जाँचें और हटाएँ।',
      h1: 'PNG मेटाडेटा रिमूवर',
      intro: 'Stable Diffusion parameters, ComfyUI वर्कफ़्लो, EXIF, C2PA caBX और टाइमस्टैम्प सहित PNG मेटाडेटा चंक जाँचें और पिक्सेल डेटा व CRC सुरक्षित रखते हुए हटाएँ।',
      faq1: {
        q: 'कौन-से PNG चंक हटाए जाते हैं और कौन-से रखे जाते हैं?',
        a: 'PixelWash tEXt, iTXt, zTXt, eXIf, caBX (C2PA) और tIME चंक हटाता है। आवश्यक इमेज और रंग चंक — IHDR, PLTE, IDAT, कलर/ICC चंक और IEND — वैध CRC के साथ बाइट-दर-बाइट सुरक्षित रखे जाते हैं।',
      },
    },
  }),

  makePage('webp-metadata-remover', 'nav_webp_remover', {
    en: {
      title: 'WebP Metadata Remover — Strip EXIF, XMP & C2PA Chunks Locally — PixelWash',
      description: 'Inspect and remove EXIF, GPS, XMP, C2PA, and JUMB metadata chunks from WebP images locally in your browser while preserving VP8/VP8L pixels, ICC, alpha, and animation.',
      h1: 'WebP Metadata Remover',
      intro: 'Inspect and strip EXIF, GPS, XMP, and C2PA/JUMB chunks from WebP files—updating RIFF size and VP8X flags cleanly while keeping image data, ICC profiles, alpha, and animation untouched.',
      faq1: {
        q: 'How does PixelWash clean WebP files without breaking transparency or animation?',
        a: 'PixelWash drops only EXIF, XMP, C2PA, and JUMB chunks, clears the EXIF and XMP feature bits in the VP8X header, and recalculates the RIFF container length. VP8/VP8L image data, ICCP color profiles, ALPH transparency, and animation frames are preserved byte-for-byte.',
      },
    },
    zh: {
      title: 'WebP 元数据清除器 — 本地无损移除 EXIF、XMP 与 C2PA 块 — PixelWash',
      description: '在浏览器本地检查并无损清除 WebP 图片中的 EXIF、GPS、XMP、C2PA 与 JUMB 元数据块，原样保留 VP8/VP8L 像素、ICC、透明通道与动画。',
      h1: 'WebP 元数据清除器',
      intro: '检查并移除 WebP 文件中的 EXIF、GPS、XMP 与 C2PA/JUMB 块，同步更新 RIFF 长度与 VP8X 标志位，完整保留图像数据、ICC、Alpha 透明与动画帧。',
      faq1: {
        q: 'PixelWash 如何在不破坏透明通道或动画的前提下清洗 WebP？',
        a: 'PixelWash 仅删除 EXIF、XMP、C2PA 与 JUMB 块，清除 VP8X 头部的 EXIF 与 XMP 标志位并重新计算 RIFF 容器大小；VP8/VP8L 图像数据、ICCP 色彩配置、ALPH 透明通道与动画帧全部逐字节保留。',
      },
    },
    ja: {
      title: 'WebP メタデータ削除ツール — EXIF・XMP・C2PA チャンクを無劣化除去 — PixelWash',
      description: 'WebP 画像の EXIF・GPS・XMP・C2PA・JUMB チャンクをブラウザ内で無劣化削除。VP8/VP8L 画像データ、ICC、透過、アニメーションをそのまま保持。',
      h1: 'WebP メタデータ削除ツール',
      intro: 'WebP の EXIF・GPS・XMP・C2PA/JUMB チャンクを検査して除去し、RIFF サイズと VP8X フラグを正しく更新。画像データ・ICC・透過・アニメーションはそのまま保ちます。',
      faq1: {
        q: '透過やアニメーションを壊さずに WebP を洗浄できるのはなぜですか？',
        a: 'EXIF・XMP・C2PA・JUMB チャンクのみを除去し、VP8X ヘッダの EXIF／XMP フラグをクリアして RIFF サイズを再計算するためです。VP8/VP8L 画像データ、ICCP 色プロファイル、ALPH 透過、アニメーションフレームはバイト単位で保持されます。',
      },
    },
    ko: {
      title: 'WebP 메타데이터 제거기 — EXIF, XMP, C2PA 청크 로컬 무손실 제거 — PixelWash',
      description: 'WebP 이미지에서 EXIF, GPS, XMP, C2PA, JUMB 메타데이터 청크를 브라우저에서 무손실로 제거하고 VP8/VP8L 픽셀, ICC, 투명도, 애니메이션을 그대로 유지합니다.',
      h1: 'WebP 메타데이터 제거기',
      intro: 'WebP 파일의 EXIF, GPS, XMP, C2PA/JUMB 청크를 검사·제거하고 RIFF 크기와 VP8X 플래그를 정확히 갱신하며 이미지 데이터, ICC, 알파, 애니메이션은 그대로 보존합니다.',
      faq1: {
        q: 'PixelWash는 투명도나 애니메이션을 손상하지 않고 WebP를 어떻게 정리하나요?',
        a: 'PixelWash는 EXIF, XMP, C2PA, JUMB 청크만 제거하고 VP8X 헤더의 EXIF·XMP 플래그를 해제한 뒤 RIFF 길이를 다시 계산합니다. VP8/VP8L 이미지 데이터, ICCP 색상 프로필, ALPH 투명도, 애니메이션 프레임은 바이트 단위로 유지됩니다.',
      },
    },
    es: {
      title: 'Eliminador de metadatos WebP — Borra EXIF, XMP y C2PA localmente — PixelWash',
      description: 'Inspecciona y elimina bloques EXIF, GPS, XMP, C2PA y JUMB de imágenes WebP en tu navegador conservando píxeles VP8/VP8L, ICC, transparencia y animación.',
      h1: 'Eliminador de metadatos WebP',
      intro: 'Inspecciona y elimina bloques EXIF, GPS, XMP y C2PA/JUMB de archivos WebP, actualizando el tamaño RIFF y las banderas VP8X sin tocar píxeles, ICC, alfa ni animación.',
      faq1: {
        q: '¿Cómo limpia PixelWash archivos WebP sin romper la transparencia ni la animación?',
        a: 'PixelWash elimina solo los bloques EXIF, XMP, C2PA y JUMB, limpia los bits EXIF y XMP en la cabecera VP8X y recalcula el tamaño RIFF. Los datos VP8/VP8L, perfiles ICCP, transparencia ALPH y fotogramas animados se conservan byte a byte.',
      },
    },
    fr: {
      title: 'Supprimer les métadonnées WebP — EXIF, XMP et C2PA en local — PixelWash',
      description: 'Inspectez et supprimez les blocs EXIF, GPS, XMP, C2PA et JUMB des images WebP dans votre navigateur tout en préservant VP8/VP8L, ICC, alpha et animation.',
      h1: 'Supprimer les métadonnées WebP',
      intro: 'Inspectez et supprimez les blocs EXIF, GPS, XMP et C2PA/JUMB des fichiers WebP en mettant à jour la taille RIFF et les drapeaux VP8X sans toucher aux pixels, profils ICC, alpha ni animation.',
      faq1: {
        q: 'Comment PixelWash nettoie-t-il un WebP sans casser la transparence ni l’animation ?',
        a: 'PixelWash retire uniquement les blocs EXIF, XMP, C2PA et JUMB, efface les bits EXIF et XMP dans l’en-tête VP8X et recalcule la longueur RIFF. Les données VP8/VP8L, profils ICCP, transparence ALPH et images animées sont conservés octet par octet.',
      },
    },
    de: {
      title: 'WebP-Metadaten entfernen — EXIF, XMP & C2PA lokal — PixelWash',
      description: 'Prüfen und entfernen Sie EXIF-, GPS-, XMP-, C2PA- und JUMB-Chunks aus WebP-Bildern lokal im Browser unter Erhalt von VP8/VP8L-Pixeln, ICC, Alpha und Animation.',
      h1: 'WebP-Metadaten entfernen',
      intro: 'Prüfen und entfernen Sie EXIF-, GPS-, XMP- und C2PA/JUMB-Chunks aus WebP-Dateien — RIFF-Größe und VP8X-Flags werden sauber aktualisiert, während Bilddaten, ICC, Alpha und Animation erhalten bleiben.',
      faq1: {
        q: 'Wie reinigt PixelWash WebP-Dateien ohne Transparenz oder Animation zu beschädigen?',
        a: 'PixelWash entfernt ausschließlich EXIF-, XMP-, C2PA- und JUMB-Chunks, löscht die EXIF- und XMP-Bits im VP8X-Header und berechnet die RIFF-Länge neu. VP8/VP8L-Bilddaten, ICCP-Farbprofile, ALPH-Transparenz und Animationsframes bleiben Byte für Byte erhalten.',
      },
    },
    pt: {
      title: 'Removedor de metadados WebP — Limpe EXIF, XMP e C2PA localmente — PixelWash',
      description: 'Inspecione e remova blocos EXIF, GPS, XMP, C2PA e JUMB de imagens WebP no navegador preservando pixels VP8/VP8L, ICC, transparência e animação.',
      h1: 'Removedor de metadados WebP',
      intro: 'Inspecione e remova blocos EXIF, GPS, XMP e C2PA/JUMB de arquivos WebP, atualizando o tamanho RIFF e as flags VP8X enquanto preserva pixels, ICC, alfa e animação.',
      faq1: {
        q: 'Como o PixelWash limpa arquivos WebP sem quebrar transparência ou animação?',
        a: 'O PixelWash descarta apenas os blocos EXIF, XMP, C2PA e JUMB, limpa os bits EXIF e XMP no cabeçalho VP8X e recalcula o tamanho RIFF. Dados de imagem VP8/VP8L, perfis ICCP, transparência ALPH e quadros animados são preservados byte a byte.',
      },
    },
    it: {
      title: 'Rimozione metadati WebP — Rimuovi EXIF, XMP e C2PA in locale — PixelWash',
      description: 'Ispeziona e rimuovi i chunk EXIF, GPS, XMP, C2PA e JUMB dalle immagini WebP nel browser preservando pixel VP8/VP8L, ICC, trasparenza e animazione.',
      h1: 'Rimozione metadati WebP',
      intro: 'Ispeziona e rimuovi i chunk EXIF, GPS, XMP e C2PA/JUMB dai file WebP aggiornando dimensione RIFF e flag VP8X, mantenendo intatti dati immagine, ICC, canale alfa e animazioni.',
      faq1: {
        q: 'Come pulisce i file WebP PixelWash senza rovinare trasparenza o animazione?',
        a: 'PixelWash elimina solo i chunk EXIF, XMP, C2PA e JUMB, azzera i bit EXIF e XMP nell’intestazione VP8X e ricalcola la lunghezza RIFF. Dati VP8/VP8L, profili ICCP, trasparenza ALPH e fotogrammi animati restano identici byte per byte.',
      },
    },
    ru: {
      title: 'Удаление метаданных WebP — EXIF, XMP и C2PA локально — PixelWash',
      description: 'Проверяйте и удаляйте чанки EXIF, GPS, XMP, C2PA и JUMB из WebP в браузере, сохраняя пиксели VP8/VP8L, ICC, прозрачность и анимацию.',
      h1: 'Удаление метаданных WebP',
      intro: 'Проверьте и удалите чанки EXIF, GPS, XMP и C2PA/JUMB из файлов WebP, корректно обновив размер RIFF и флаги VP8X без изменения пикселей, ICC, альфа-канала и анимации.',
      faq1: {
        q: 'Как PixelWash очищает WebP, не повреждая прозрачность и анимацию?',
        a: 'PixelWash удаляет только чанки EXIF, XMP, C2PA и JUMB, сбрасывает биты EXIF и XMP в заголовке VP8X и пересчитывает длину контейнера RIFF. Данные VP8/VP8L, профили ICCP, прозрачность ALPH и кадры анимации сохраняются побайтно.',
      },
    },
    ar: {
      title: 'إزالة بيانات WebP الوصفية — حذف EXIF وXMP وC2PA محليًا — PixelWash',
      description: 'افحص وأزل كتل EXIF وGPS وXMP وC2PA وJUMB من صور WebP محليًا في متصفحك مع الحفاظ على بيانات VP8/VP8L وICC والشفافية والحركة.',
      h1: 'إزالة بيانات WebP الوصفية',
      intro: 'افحص وأزل كتل EXIF وGPS وXMP وC2PA/JUMB من ملفات WebP مع تحديث حجم RIFF وأعلام VP8X بدقة، مع إبقاء بيانات الصورة وICC والشفافية والحركة دون تغيير.',
      faq1: {
        q: 'كيف ينظّف PixelWash ملفات WebP دون الإضرار بالشفافية أو الحركة؟',
        a: 'يحذف PixelWash كتل EXIF وXMP وC2PA وJUMB فقط، ويمسح بتّات EXIF وXMP في ترويسة VP8X، ويعيد حساب طول حاوية RIFF. وتبقى بيانات VP8/VP8L وملفات ألوان ICCP وشفافية ALPH وإطارات الحركة محفوظة بايتًا ببايت.',
      },
    },
    hi: {
      title: 'WebP मेटाडेटा रिमूवर — EXIF, XMP और C2PA चंक लोकल हटाएँ — PixelWash',
      description: 'VP8/VP8L पिक्सेल, ICC, पारदर्शिता और एनीमेशन सुरक्षित रखते हुए ब्राउज़र में WebP इमेज से EXIF, GPS, XMP, C2PA और JUMB चंक लोकल व लॉसलेस हटाएँ।',
      h1: 'WebP मेटाडेटा रिमूवर',
      intro: 'WebP फ़ाइलों से EXIF, GPS, XMP और C2PA/JUMB चंक जाँचें और हटाएँ—RIFF आकार व VP8X फ़्लैग सही से अपडेट होते हैं और इमेज डेटा, ICC, अल्फ़ा व एनीमेशन सुरक्षित रहते हैं।',
      faq1: {
        q: 'PixelWash पारदर्शिता या एनीमेशन को नुकसान पहुँचाए बिना WebP कैसे साफ़ करता है?',
        a: 'PixelWash केवल EXIF, XMP, C2PA और JUMB चंक हटाता है, VP8X हेडर में EXIF और XMP फ़्लैग साफ़ करता है और RIFF कंटेनर की लंबाई दोबारा गणना करता है। VP8/VP8L इमेज डेटा, ICCP रंग प्रोफ़ाइल, ALPH पारदर्शिता और एनीमेशन फ़्रेम बाइट-दर-बाइट सुरक्षित रहते हैं।',
      },
    },
  }),
];
