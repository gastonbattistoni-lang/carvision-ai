/* ==========================================================================
   CARVISION AI - CORE APPLICATION LOGIC
   ========================================================================== */

// --- Global Application State ---
const state = {
    apiKey: localStorage.getItem('carvision_api_key') || '',
    apiModel: localStorage.getItem('carvision_api_model') || 'gemini-2.5-flash',
    files: [], // Array of objects: { file, name, size, base64, url }
    carProfile: {
        brand: '',
        model: '',
        year: '',
        bodyType: '',
        condition: ''
    },
    analysisResults: null,
    isScanning: false,
    activeTab: 'photos' // 'photos' | 'commercial'
};

// --- DOM Selectors ---
const DOM = {
    // Header
    modeBadge: document.getElementById('mode-badge'),
    modeText: document.getElementById('mode-text'),
    btnSettings: document.getElementById('btn-settings'),

    // Hero Section
    secHero: document.getElementById('sec-hero'),
    btnStart: document.getElementById('btn-start'),
    secWorkflow: document.getElementById('sec-workflow'),

    // Form & Upload
    vehicleForm: document.getElementById('vehicle-form'),
    carBrand: document.getElementById('car-brand'),
    carModel: document.getElementById('car-model'),
    carYear: document.getElementById('car-year'),
    carBody: document.getElementById('car-body'),
    carCondition: document.getElementById('car-condition'),
    dropzone: document.getElementById('dropzone'),
    fileInput: document.getElementById('file-input'),
    thumbnailsWrapper: document.getElementById('thumbnails-wrapper'),
    thumbnailsGrid: document.getElementById('thumbnails-grid'),
    fileCount: document.getElementById('file-count'),
    btnClearImages: document.getElementById('btn-clear-images'),
    btnAnalyze: document.getElementById('btn-analyze'),

    // Scanning screen
    secScanning: document.getElementById('sec-scanning'),
    scannerCurrentImg: document.getElementById('scanner-current-img'),
    scannerCarName: document.getElementById('hud-car-name'),
    scannerMethod: document.getElementById('hud-method'),
    scannerProgressBar: document.getElementById('scanner-progress-bar'),
    scannerSteps: {
        1: document.getElementById('step-1'),
        2: document.getElementById('step-2'),
        3: document.getElementById('step-3'),
        4: document.getElementById('step-4'),
        5: document.getElementById('step-5')
    },

    // Results Dashboard
    secResults: document.getElementById('sec-results'),
    scoreRingProgress: document.getElementById('score-ring-progress'),
    scoreTextValue: document.getElementById('score-text-value'),
    scoreRatingLabel: document.getElementById('score-rating-label'),
    resCarTitle: document.getElementById('res-car-title'),
    sumPhotosCount: document.getElementById('sum-photos-count'),
    sumCoverIndex: document.getElementById('sum-cover-index'),
    sumReplaceCount: document.getElementById('sum-replace-count'),
    sumMissingCount: document.getElementById('sum-missing-count'),
    btnExportPdf: document.getElementById('btn-export-pdf'),
    btnRestart: document.getElementById('btn-restart'),

    // Tabs
    tabBtnPhotos: document.getElementById('tab-btn-photos'),
    tabBtnCommercial: document.getElementById('tab-btn-commercial'),
    panelPhotos: document.getElementById('panel-photos'),
    panelCommercial: document.getElementById('panel-commercial'),

    // Photos tab items
    coverRecommendationDesc: document.getElementById('cover-recommendation-desc'),
    photoAnalysisGrid: document.getElementById('photo-analysis-grid'),
    checklistContainer: document.getElementById('checklist-container'),
    photographerTipsList: document.getElementById('photographer-tips-list'),

    // Commercial tab items
    commercialSuggestedTitle: document.getElementById('commercial-suggested-title'),
    commercialSuggestedDesc: document.getElementById('commercial-suggested-desc'),
    btnCopyListing: document.getElementById('btn-copy-listing'),
    commercialHighlightsList: document.getElementById('commercial-highlights-list'),
    commercialTriggersGrid: document.getElementById('commercial-triggers-grid'),
    commercialPostingTipsList: document.getElementById('commercial-posting-tips-list'),

    // Settings Modal
    modalSettings: document.getElementById('modal-settings'),
    settingApiKey: document.getElementById('setting-api-key'),
    settingModel: document.getElementById('setting-model'),
    btnSaveSettings: document.getElementById('btn-save-settings'),
    btnCloseSettings: document.getElementById('btn-close-settings'),

    // Zoom Modal
    modalZoom: document.getElementById('modal-zoom'),
    zoomImg: document.getElementById('zoom-img'),
    zoomTitle: document.getElementById('zoom-title'),
    zoomValSharpness: document.getElementById('zoom-val-sharpness'),
    zoomValLighting: document.getElementById('zoom-val-lighting'),
    zoomValFraming: document.getElementById('zoom-val-framing'),
    zoomValCleanliness: document.getElementById('zoom-val-cleanliness'),
    zoomCommentText: document.getElementById('zoom-comment-text'),
    btnCloseZoom: document.getElementById('btn-close-zoom')
};

// --- Initialization ---
function init() {
    updateSystemModeUI();
    registerEventListeners();
    
    // Set settings values in UI
    DOM.settingApiKey.value = state.apiKey;
    DOM.settingModel.value = state.apiModel;
}

// Update the glowing UI mode badge
function updateSystemModeUI() {
    if (state.apiKey && state.apiKey.trim() !== '') {
        DOM.modeBadge.className = 'mode-badge badge-live';
        DOM.modeText.textContent = 'Modo Vision IA';
        DOM.scannerMethod.textContent = 'LIVE_GEMINI_API';
    } else {
        DOM.modeBadge.className = 'mode-badge badge-demo';
        DOM.modeText.textContent = 'Modo Demo';
        DOM.scannerMethod.textContent = 'SIMULATION_MODE';
    }
}

// --- Event Listeners ---
function registerEventListeners() {
    // Smooth transition from landing hero to workflow
    DOM.btnStart.addEventListener('click', (e) => {
        e.preventDefault();
        DOM.secWorkflow.classList.add('show-init');
        DOM.secWorkflow.scrollIntoView({ behavior: 'smooth' });
    });

    // Form inputs and validation
    const formInputs = [DOM.carBrand, DOM.carModel, DOM.carYear, DOM.carBody, DOM.carCondition];
    formInputs.forEach(input => {
        input.addEventListener('input', validateForm);
        input.addEventListener('change', validateForm);
    });

    // File Drag & Drop events
    DOM.dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        DOM.dropzone.classList.add('dragover');
    });

    DOM.dropzone.addEventListener('dragleave', () => {
        DOM.dropzone.classList.remove('dragover');
    });

    DOM.dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        DOM.dropzone.classList.remove('dragover');
        if (e.dataTransfer.files) {
            handleFiles(e.dataTransfer.files);
        }
    });

    DOM.fileInput.addEventListener('change', (e) => {
        if (e.target.files) {
            handleFiles(e.target.files);
        }
    });

    // Clear images button
    DOM.btnClearImages.addEventListener('click', clearAllImages);

    // Analyze Button
    DOM.btnAnalyze.addEventListener('click', startAnalysisFlow);

    // Settings Modal
    DOM.btnSettings.addEventListener('click', () => toggleModal(DOM.modalSettings, true));
    DOM.btnCloseSettings.addEventListener('click', () => toggleModal(DOM.modalSettings, false));
    DOM.btnSaveSettings.addEventListener('click', saveSettings);

    // Modal Close on click outside card
    [DOM.modalSettings, DOM.modalZoom].forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                toggleModal(modal, false);
            }
        });
    });

    // Zoom modal close
    DOM.btnCloseZoom.addEventListener('click', () => toggleModal(DOM.modalZoom, false));

    // Tabs toggle
    DOM.tabBtnPhotos.addEventListener('click', () => switchTab('photos'));
    DOM.tabBtnCommercial.addEventListener('click', () => switchTab('commercial'));

    // Copy listing clipboard
    DOM.btnCopyListing.addEventListener('click', copyListingToClipboard);

    // Restart button
    DOM.btnRestart.addEventListener('click', resetApplicationToHome);

    // Export PDF
    DOM.btnExportPdf.addEventListener('click', () => {
        window.print();
    });
}

// --- Modal Helper ---
function toggleModal(modalEl, show) {
    if (show) {
        modalEl.classList.remove('hide');
        document.body.style.overflow = 'hidden'; // Lock scroll
    } else {
        modalEl.classList.add('hide');
        document.body.style.overflow = ''; // Unlock scroll
    }
}

// Save settings to LocalStorage
function saveSettings() {
    state.apiKey = DOM.settingApiKey.value.trim();
    state.apiModel = DOM.settingModel.value;
    
    localStorage.setItem('carvision_api_key', state.apiKey);
    localStorage.setItem('carvision_api_model', state.apiModel);
    
    updateSystemModeUI();
    toggleModal(DOM.modalSettings, false);
    
    showToast('Configuración guardada correctamente.');
}

// --- Image Handling & Reader ---
function handleFiles(fileList) {
    const validImages = Array.from(fileList).filter(file => file.type.startsWith('image/'));
    
    if (validImages.length === 0) {
        alert('Por favor selecciona archivos de imagen válidos (JPG, PNG).');
        return;
    }

    if (state.files.length + validImages.length > 10) {
        alert('Puedes subir un máximo de 10 fotos para análisis.');
        return;
    }

    validImages.forEach(file => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onloadend = () => {
            state.files.push({
                file: file,
                name: file.name,
                size: file.size,
                base64: reader.result,
                url: URL.createObjectURL(file)
            });
            renderThumbnails();
            validateForm();
        };
    });
}

function renderThumbnails() {
    DOM.thumbnailsGrid.innerHTML = '';
    
    if (state.files.length > 0) {
        DOM.thumbnailsWrapper.classList.remove('hide');
        DOM.fileCount.textContent = state.files.length;
        
        state.files.forEach((fileObj, idx) => {
            const card = document.createElement('div');
            card.className = 'thumbnail-card';
            
            const img = document.createElement('img');
            img.src = fileObj.url;
            img.alt = fileObj.name;
            
            const btnRemove = document.createElement('button');
            btnRemove.className = 'btn-remove';
            btnRemove.innerHTML = '&times;';
            btnRemove.title = 'Quitar foto';
            btnRemove.addEventListener('click', (e) => {
                e.stopPropagation();
                removeImage(idx);
            });
            
            card.appendChild(img);
            card.appendChild(btnRemove);
            DOM.thumbnailsGrid.appendChild(card);
        });
    } else {
        DOM.thumbnailsWrapper.classList.add('hide');
    }
}

function removeImage(index) {
    // Revoke object URL to prevent memory leak
    URL.revokeObjectURL(state.files[index].url);
    state.files.splice(index, 1);
    renderThumbnails();
    validateForm();
}

function clearAllImages() {
    state.files.forEach(fileObj => {
        URL.revokeObjectURL(fileObj.url);
    });
    state.files = [];
    renderThumbnails();
    validateForm();
}

// --- Validation Form ---
function validateForm() {
    const isFormValid = DOM.carBrand.value.trim() !== '' &&
                        DOM.carModel.value.trim() !== '' &&
                        DOM.carYear.value.trim() !== '' &&
                        DOM.carBody.value !== '';
    
    const hasImages = state.files.length > 0;
    
    if (isFormValid && hasImages) {
        DOM.btnAnalyze.classList.remove('btn-disabled');
        DOM.btnAnalyze.removeAttribute('disabled');
    } else {
        DOM.btnAnalyze.classList.add('btn-disabled');
        DOM.btnAnalyze.setAttribute('disabled', 'true');
    }
}

// Save profile data from form
function saveCarProfile() {
    state.carProfile = {
        brand: DOM.carBrand.value.trim(),
        model: DOM.carModel.value.trim(),
        year: parseInt(DOM.carYear.value),
        bodyType: DOM.carBody.value,
        condition: DOM.carCondition.value
    };
}

// --- Tab Controller ---
function switchTab(tabId) {
    state.activeTab = tabId;
    
    if (tabId === 'photos') {
        DOM.tabBtnPhotos.classList.add('active');
        DOM.tabBtnCommercial.classList.remove('active');
        DOM.panelPhotos.classList.add('active');
        DOM.panelCommercial.classList.remove('active');
    } else {
        DOM.tabBtnPhotos.classList.remove('active');
        DOM.tabBtnCommercial.classList.add('active');
        DOM.panelPhotos.classList.remove('active');
        DOM.panelCommercial.classList.add('active');
    }
}

// --- Toast notification utility ---
function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast-alert';
    toast.textContent = message;
    
    // Simple inline style to position toast dynamically
    Object.assign(toast.style, {
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        background: 'var(--color-success)',
        color: '#070b13',
        padding: '12px 24px',
        borderRadius: '8px',
        fontWeight: '700',
        zIndex: '9999',
        boxShadow: '0 5px 15px rgba(0,0,0,0.3)',
        animation: 'scaleIn 0.3s ease-out'
    });
    
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.5s ease';
        setTimeout(() => toast.remove(), 500);
    }, 3000);
}

// --- Scanning Flow orchestrator ---
function startAnalysisFlow() {
    saveCarProfile();
    
    // Hide Workflow & Hero, Show Scanning
    DOM.secHero.classList.add('hide');
    DOM.secWorkflow.classList.add('hide');
    DOM.secScanning.classList.remove('hide');
    
    state.isScanning = true;
    DOM.scannerCarName.textContent = `${state.carProfile.brand.toUpperCase()} ${state.carProfile.model.toUpperCase()}`;

    // Slide scanner images loop
    let currentImgIdx = 0;
    DOM.scannerCurrentImg.src = state.files[currentImgIdx].url;
    
    const imgInterval = setInterval(() => {
        if (!state.isScanning) {
            clearInterval(imgInterval);
            return;
        }
        currentImgIdx = (currentImgIdx + 1) % state.files.length;
        DOM.scannerCurrentImg.src = state.files[currentImgIdx].url;
    }, 800);

    // Run steps and progress bar
    runScanningSteps(imgInterval);
}

function runScanningSteps(imgInterval) {
    let progress = 0;
    let currentStep = 1;
    
    // Progress increment timer
    const progressTimer = setInterval(() => {
        if (progress < 100) {
            progress += 1;
            DOM.scannerProgressBar.style.width = `${progress}%`;
            
            // Advance steps in UI based on progress thresholds
            if (progress === 20) {
                advanceStep(1, 2);
                currentStep = 2;
            } else if (progress === 45) {
                advanceStep(2, 3);
                currentStep = 3;
            } else if (progress === 70) {
                advanceStep(3, 4);
                currentStep = 4;
            } else if (progress === 88) {
                advanceStep(4, 5);
                currentStep = 5;
            }
        } else {
            clearInterval(progressTimer);
            clearInterval(imgInterval);
            state.isScanning = false;
            
            // Trigger actual AI or Simulation
            if (state.apiKey && state.apiKey.trim() !== '') {
                callGeminiVisionAPI();
            } else {
                generateSimulationReport();
            }
        }
    }, 50); // Total time is roughly 5 seconds
}

function advanceStep(prevIdx, nextIdx) {
    const prevStep = DOM.scannerSteps[prevIdx];
    const nextStep = DOM.scannerSteps[nextIdx];
    
    prevStep.className = 'step success';
    prevStep.querySelector('i').className = 'fa-solid fa-circle-check';
    
    nextStep.className = 'step';
    nextStep.querySelector('i').className = 'fa-solid fa-spinner fa-spin';
}

function finishAllSteps() {
    Object.values(DOM.scannerSteps).forEach(step => {
        step.className = 'step success';
        step.querySelector('i').className = 'fa-solid fa-circle-check';
    });
}

// --- Simulation Engine ---
function generateSimulationReport() {
    finishAllSteps();
    
    const brand = state.carProfile.brand;
    const model = state.carProfile.model;
    const year = state.carProfile.year;
    const body = state.carProfile.bodyType;
    const cond = state.carProfile.condition;

    // Build evaluations for uploaded photos
    const photoEvaluations = [];
    const numPhotos = state.files.length;
    
    // We force Photo index 0 to always be cover-ready as the default template
    for (let i = 0; i < numPhotos; i++) {
        let score, sharpness, lighting, framing, cleanliness, verdict, badge;
        
        if (i === 0) {
            score = 92;
            sharpness = 95;
            lighting = 90;
            framing = 94;
            cleanliness = 90;
            badge = "Portada Recomendada";
            verdict = "Excelente toma frontal de tres cuartos (3/4). El encuadre es amplio y centrado. La iluminación resalta las líneas de diseño del capó. El fondo no distrae. Cumple perfectamente con los estándares de publicación profesional.";
        } else if (i === 1) {
            score = 86;
            sharpness = 88;
            lighting = 85;
            framing = 82;
            cleanliness = 90;
            badge = "Buena";
            verdict = "Vista lateral del vehículo en buenas condiciones. La nitidez es excelente, lo que permite observar el estado de las llantas y guardabarros. El brillo solar causa leves reflejos en los cristales, pero el resultado es altamente profesional.";
        } else if (i === 2) {
            // Force one poor image for demonstration purposes (replace recommendation)
            score = 52;
            sharpness = 48;
            lighting = 60;
            framing = 55;
            cleanliness = 45;
            badge = "Requiere Atención";
            verdict = "Toma a contraluz o con desenfoque marcado en el maletero/habitáculo. Se observan elementos de limpieza o pertenencias personales en el fondo que le restan profesionalismo. Se sugiere re-encuadrar y limpiar el área antes de disparar.";
        } else {
            // General scores
            score = 78 + (i % 2) * 5;
            sharpness = 80;
            lighting = 75;
            framing = 82;
            cleanliness = 78;
            badge = "Buena";
            verdict = "Toma de detalles del interior/tablero. Muestra los acabados del modelo de forma satisfactoria. Asegúrate de encender el tablero para comprobar el kilometraje del vehículo en las imágenes del listado.";
        }
        
        photoEvaluations.push({
            index: i,
            score,
            sharpness,
            lighting,
            framing,
            cleanliness,
            verdict,
            badge
        });
    }

    // Determine overall score
    const avgScore = Math.round(photoEvaluations.reduce((sum, item) => sum + item.score, 0) / numPhotos);
    
    // Dynamic checklist of missing angles based on amount of photos uploaded
    // (If fewer images uploaded, more items are marked missing)
    const checklistItems = [
        { name: "Frente 3/4 (Portada)", isMissing: numPhotos < 1, desc: "El ángulo primario para portales." },
        { name: "Perfil Lateral", isMissing: numPhotos < 2, desc: "Para evaluar neumáticos, llantas y pintura." },
        { name: "Trasera 3/4", isMissing: numPhotos < 4, desc: "Muestra ópticas traseras y maletero cerrado." },
        { name: "Tablero de Instrumentos", isMissing: numPhotos < 3, desc: "Muestra kilometraje y consola central." },
        { name: "Asientos y Tapicería", isMissing: numPhotos < 5, desc: "Evidencia el trato interior del auto." },
        { name: "Compartimento del Motor", isMissing: numPhotos < 6, desc: "Crucial para certificar limpieza mecánica." },
        { name: "Detalle de Neumáticos", isMissing: numPhotos < 7, desc: "Muestra la vida útil restante del neumático." },
        { name: "Maletero / Caja", isMissing: numPhotos < 8, desc: "Muestra espacio de carga y rueda de auxilio." }
    ];

    // Photographer tips
    const photographerTips = [
        "Alinea las ruedas delanteras rectas o ligeramente giradas hacia la cámara en la toma de portada. Ruedas torcidas restan elegancia.",
        "Fotografía el vehículo durante la 'hora dorada' (amanecer o atardecer) para evitar sombras duras que distorsionen los colores de la carrocería.",
        "Agáchate a la altura de los faros para tomar las fotos de frente. Disparar de pie genera un ángulo picado poco favorecedor.",
        "Limpia meticulosamente las alfombras y el panel antes de tomar las fotos interiores. La IA detecta el polvo sobre la pantalla central."
    ];

    // Commercial Advice Generator
    const modelLower = model.toLowerCase();
    let highlights = [];
    let emotionalTriggers = [];
    let title = `${brand} ${model} ${year} | ${cond} Estado`;
    let copy = "";

    // Tailor comments per body type
    if (body === "SUV") {
        highlights = [
            "Excelente espacio interior familiar y habitabilidad.",
            "Posición de manejo elevada para mayor seguridad y confort en ruta.",
            "Gran capacidad de carga en maletero para viajes.",
            "Equipamiento de seguridad activa y pasiva ideal para la familia."
        ];
        emotionalTriggers = [
            { name: "Seguridad Familiar", icon: "fa-shield-halved", class: "trigger-security", text: "Brinda paz mental a familias que priorizan la protección vial." },
            { name: "Aventura", icon: "fa-compass", class: "trigger-passion", text: "Activa el deseo de viajes de fin de semana y paseos al aire libre." }
        ];
        copy = `¡EL SUV FAMILIAR QUE ESTABAS BUSCANDO! 🚗✨\n\nPresentamos este espectacular ${brand} ${model} año ${year} en estado ${cond.toLowerCase()}.\n\nDiseñado para quienes no negocian la seguridad ni el confort de su familia. Con un interior sumamente espacioso, excelente despeje del suelo y equipamiento tecnológico de vanguardia.\n\nDestacados del vehículo:\n✅ Espacio interior premium y modular.\n✅ Historial de mantenimiento al día.\n✅ Tecnología y conectividad a bordo.\n\n*Vehículo inspeccionado en sus puntos críticos de chasis y motor.*\n\nContacta ahora para coordinar una visita o prueba de manejo. ¡No pierdas esta oportunidad!`;
    } else if (body === "Pickup") {
        highlights = [
            "Motor de alto torque ideal para trabajo y arrastre.",
            "Caja de carga con recubrimiento protector en excelente estado.",
            "Suspensión robusta apta para terrenos difíciles.",
            "Gran valor de reventa en el mercado local."
        ];
        emotionalTriggers = [
            { name: "Confiabilidad", icon: "fa-handshake", class: "trigger-trust", text: "Atrae a trabajadores y productores que necesitan una herramienta irrompible." },
            { name: "Estatus", icon: "fa-crown", class: "trigger-status", text: "Conecta con usuarios urbanos que valoran la imponencia de las camionetas." }
        ];
        copy = `🔥 PODER Y CONFIABILIDAD SIN LÍMITES - ${brand.toUpperCase()} ${model.toUpperCase()} ${year} 🔥\n\n¿Buscas fuerza para el trabajo diario o una compañera de viajes off-road? Esta pickup ${brand} ${model} en estado ${cond.toLowerCase()} es la opción ideal.\n\nEquipada para rendir al máximo bajo cualquier circunstancia con un chasis impecable, neumáticos con amplia vida útil y confort interior de primer nivel.\n\nCaracterísticas Clave:\n✅ Caja de carga lista para el trabajo diario.\n✅ Tracción y suspensión robustas listas para el campo o la ciudad.\n✅ Cabina ergonómica equipada con sistemas modernos.\n\n*Documentación al día lista para transferencia inmediata.*\n\nEscríbenos hoy para recibir más fotos en detalle o agendar tu prueba de manejo.`;
    } else if (body === "Deportivo" || body === "Coupé") {
        highlights = [
            "Diseño aerodinámico llamativo que atrae miradas.",
            "Excelente respuesta de aceleración y dinámica de conducción deportiva.",
            "Llantas de aleación de perfil bajo en impecable estado.",
            "Equipamiento de alto rendimiento y sonido premium."
        ];
        emotionalTriggers = [
            { name: "Pasión", icon: "fa-fire", class: "trigger-passion", text: "Fomenta la adrenalina y el disfrute de la conducción pura." },
            { name: "Estatus", icon: "fa-gem", class: "trigger-status", text: "Proyecta éxito, exclusividad y estilo de vida premium." }
        ];
        copy = `🏁 SIENTE LA ADRENALINA: ${brand.toUpperCase()} ${model.toUpperCase()} ${year} 🏁\n\nPara los amantes de la conducción pura y el estilo deportivo. Ponemos a la venta este impecable ${brand} ${model} coupé año ${year} en condiciones ${cond.toLowerCase()}.\n\nUn vehículo que combina diseño agresivo, aceleración ágil y comportamiento dinámico excelente en curvas. Cuidado al extremo con sus mantenimientos rigurosos.\n\nAtributos Exclusivos:\n✅ Diseño coupé deportivo y aerodinámico.\n✅ Llantas de aleación ligera sin cordoneadas.\n✅ Habitáculo orientado al conductor con butacas deportivas.\n\n¡Un auto para disfrutar cada kilómetro! Recibimos menor valor de nuestro interés.\n\nContáctanos hoy mismo para coordinar una cita exclusiva en nuestro salón.`;
    } else { // Sedán, Hatchback, etc.
        highlights = [
            "Excelente consumo de combustible, ideal para uso urbano diario.",
            "Dimensiones compactas para estacionamiento ágil y conducción suave.",
            "Costo de mantenimiento económico y disponibilidad de repuestos.",
            "Confort de marcha y habitáculo silencioso."
        ];
        emotionalTriggers = [
            { name: "Tranquilidad / Economía", icon: "fa-piggy-bank", class: "trigger-trust", text: "Ideal para profesionales y estudiantes que buscan eficiencia y bajo consumo." },
            { name: "Seguridad Urbana", icon: "fa-shield", class: "trigger-security", text: "Transmite paz mental en el traslado diario dentro de la ciudad." }
        ];
        copy = `✨ TU COMPAÑERO DIARIO IDEAL: ${brand.toUpperCase()} ${model.toUpperCase()} ${year} ✨\n\nEficiencia, confort y confiabilidad en un solo vehículo. Vendo ${brand} ${model} modelo ${year} en estado ${cond.toLowerCase()}.\n\nPerfecto para moverte en la ciudad con el menor consumo de combustible y un andar sumamente placentero. Excelente estado de interiores y pintura.\n\nPrincipales ventajas:\n✅ Motor de bajo consumo y mantenimiento económico.\n✅ Tapizados y consola central impecables.\n✅ Dirección asistida ligera y maniobrabilidad óptima.\n\n*Servicios oficiales realizados en tiempo y forma.*\n\nAgenda tu visita hoy y llévatelo transferido de inmediato. Envíanos un mensaje privado.`;
    }

    const postingTips = [
        "Publica el precio exacto y aclara si es negociable. Las publicaciones con 'consultar precio' tienen un 60% menos de consultas.",
        "Menciona explícitamente el kilometraje en las primeras líneas de la descripción; es el segundo dato que busca el comprador.",
        "Ofrece garantía de 3 o 6 meses por escrito si eres concesionaria, esto incrementa la confianza en un 40%."
    ];

    state.analysisResults = {
        overallScore: avgScore,
        scoreLabel: avgScore >= 90 ? "Excelente" : avgScore >= 75 ? "Muy Bueno" : avgScore >= 60 ? "Aceptable" : "Bajo",
        coverPhotoIndex: 0,
        photoEvaluations,
        missingAngles: checklistItems,
        photographerTips,
        commercialAdvice: {
            listingTitle: title,
            copy: copy,
            highlights,
            emotionalTriggers,
            postingTips
        }
    };

    // Transition to Dashboard
    setTimeout(() => {
        DOM.secScanning.classList.add('hide');
        DOM.secResults.classList.remove('hide');
        renderResultsDashboard();
    }, 800);
}

// --- Live Gemini API Integration ---
async function callGeminiVisionAPI() {
    finishAllSteps();
    
    const brand = state.carProfile.brand;
    const model = state.carProfile.model;
    const year = state.carProfile.year;
    const body = state.carProfile.bodyType;
    const cond = state.carProfile.condition;
    
    // Prepare Gemini Request Payload
    // Format image parts for Gemini API
    const imageParts = state.files.map((fileObj, idx) => {
        // Base64 format from FileReader starts with: "data:image/jpeg;base64,..."
        // We must extract only the raw base64 string
        const base64Data = fileObj.base64.split(',')[1];
        const mimeType = fileObj.file.type;
        
        return {
            inlineData: {
                mimeType: mimeType,
                data: base64Data
            }
        };
    });

    const promptText = `
        Analiza las fotos de este vehículo usado marca "${brand}", modelo "${model}", año ${year}, tipo de carrocería "${body}" en estado "${cond}".
        
        Actúa como un fotógrafo profesional automotriz y como un experto en marketing de ventas de concesionarios de usados.
        
        Debes evaluar las imágenes provistas (se han subido ${state.files.length} imágenes).
        
        IMPORTANTE: Devuelve la respuesta en formato JSON puro. No agregues bloques de código de markdown como \`\`\`json. Solo devuelve el texto del objeto JSON estructurado exactamente así:
        {
          "overallScore": un número entero del 1 al 100 que resuma el promedio de calidad,
          "scoreLabel": una palabra de calificación ("Excelente", "Muy Bueno", "Aceptable", "Bajo"),
          "coverPhotoIndex": el índice (entero de 0 a ${state.files.length - 1}) de la imagen que consideras mejor para portada,
          "photoEvaluations": [
             {
                "index": número entero del índice de la foto evaluada,
                "score": puntuación de esta foto del 1 al 100,
                "sharpness": puntuación de nitidez de 1 a 100,
                "lighting": puntuación de iluminación de 1 a 100,
                "framing": puntuación de encuadre/ángulo de 1 a 100,
                "cleanliness": puntuación de limpieza visual de 1 a 100 (sin desorden en el fondo o auto sucio),
                "verdict": "Un veredicto de 2 oraciones en español analizando la foto y aconsejando qué corregir.",
                "badge": "La etiqueta adecuada para la foto: 'Portada Recomendada', 'Buena' o 'Requiere Atención'"
             }
          ],
          "missingAngles": [
             { "name": "Frente 3/4 (Portada)", "isMissing": true o false, "description": "Por qué es importante o qué muestra" },
             { "name": "Perfil Lateral", "isMissing": true o false, "description": "Por qué es importante" },
             { "name": "Trasera 3/4", "isMissing": true o false, "description": "Por qué es importante" },
             { "name": "Tablero e Instrumentos", "isMissing": true o false, "description": "Por qué es importante" },
             { "name": "Asientos y Tapicería", "isMissing": true o false, "description": "Por qué es importante" },
             { "name": "Compartimento Motor", "isMissing": true o false, "description": "Por qué es importante" },
             { "name": "Detalle de Llantas/Neumáticos", "isMissing": true o false, "description": "Por qué es importante" },
             { "name": "Maletero / Caja", "isMissing": true o false, "description": "Por qué es importante" }
          ],
          "photographerTips": [
             "Consejo 1 en español para el fotógrafo sobre cómo mejorar el lote de fotos",
             "Consejo 2 en español",
             "Consejo 3 en español"
          ],
          "commercialAdvice": {
             "listingTitle": "Un título comercial optimizado para clasificados online en español",
             "copy": "Un texto publicitario persuasivo y estructurado en español listo para copiar en MercadoLibre. Usa emojis, destaca la marca, modelo, kilometraje simulado coherente y estado de conservación.",
             "highlights": [
                "Punto fuerte comercial 1 del vehículo",
                "Punto fuerte comercial 2",
                "Punto fuerte comercial 3"
             ],
             "emotionalTriggers": [
                { "name": "Seguridad", "icon": "fa-shield-halved", "class": "trigger-security", "text": "Mensaje emocional de confianza sobre el vehículo" },
                { "name": "Pasión / Estatus", "icon": "fa-fire", "class": "trigger-passion", "text": "Mensaje emocional de diseño, confort o poder" }
             ],
             "postingTips": [
                "Consejo comercial de publicación 1 en español",
                "Consejo comercial de publicación 2 en español"
             ]
          }
        }
        
        Sé crítico y detallista con las imágenes de entrada. Si hay fondos sucios, autos mal encuadrados o imágenes borrosas, califícalas bajo y da recomendaciones útiles.
    `;

    const contents = [
        {
            parts: [
                { text: promptText },
                ...imageParts
            ]
        }
    ];

    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${state.apiModel}:generateContent?key=${state.apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: contents,
                generationConfig: {
                    responseMimeType: "application/json"
                }
            })
        });

        if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.error?.message || 'Error en la petición de Gemini API');
        }

        const data = await response.json();
        let rawText = data.candidates[0].content.parts[0].text;
        
        // Clean markdown backticks if present
        rawText = rawText.replace(/^```json/i, '').replace(/```$/, '').trim();
        
        const parsedResults = JSON.parse(rawText);
        state.analysisResults = parsedResults;

        // Transition to Results screen
        DOM.secScanning.classList.add('hide');
        DOM.secResults.classList.remove('hide');
        renderResultsDashboard();

    } catch (error) {
        console.error('Gemini API Error:', error);
        alert(`Ocurrió un error al contactar con la API de Gemini: ${error.message}. Se activará el Modo Demo para no interrumpir tu flujo.`);
        generateSimulationReport();
    }
}

// --- Dashboard Render Engine ---
function renderResultsDashboard() {
    const res = state.analysisResults;
    
    // Set text titles
    DOM.resCarTitle.textContent = `${state.carProfile.brand} ${state.carProfile.model} (${state.carProfile.year})`;
    DOM.sumPhotosCount.textContent = state.files.length;
    DOM.sumCoverIndex.textContent = `Foto #${res.coverPhotoIndex + 1}`;
    
    const badPhotosCount = res.photoEvaluations.filter(p => p.badge === 'Requiere Atención' || p.score < 60).length;
    DOM.sumReplaceCount.textContent = badPhotosCount;

    const missingCount = res.missingAngles.filter(a => a.isMissing).length;
    DOM.sumMissingCount.textContent = missingCount;

    // Set Circle score
    animateRadialScore(res.overallScore);
    DOM.scoreRatingLabel.textContent = res.scoreLabel;
    
    // Set correct color class on rating badge
    if (res.overallScore >= 90) {
        DOM.scoreRatingLabel.style.color = 'var(--color-success)';
    } else if (res.overallScore >= 75) {
        DOM.scoreRatingLabel.style.color = 'var(--color-warning)';
    } else {
        DOM.scoreRatingLabel.style.color = 'var(--color-secondary)';
    }

    // Cover Photo Section
    DOM.coverRecommendationDesc.textContent = `La Foto #${res.coverPhotoIndex + 1} es recomendada como portada. ${res.photoEvaluations[res.coverPhotoIndex]?.verdict || ''}`;

    // Render individual photo evaluations cards
    DOM.photoAnalysisGrid.innerHTML = '';
    res.photoEvaluations.forEach(evalObj => {
        const fileObj = state.files[evalObj.index];
        if (!fileObj) return; // Guard clause if indexes get mismatched
        
        const isReplace = evalObj.badge === 'Requiere Atención' || evalObj.score < 60;
        const cardClass = isReplace ? 'analysis-photo-card card-replace' : 'analysis-photo-card';
        
        // Define score color class
        let scoreClass = 'score-high';
        let fillClass = 'fill-high';
        if (evalObj.score < 60) {
            scoreClass = 'score-low';
            fillClass = 'fill-low';
        } else if (evalObj.score < 80) {
            scoreClass = 'score-med';
            fillClass = 'fill-med';
        }

        const card = document.createElement('div');
        card.className = cardClass;
        card.innerHTML = `
            <div class="photo-visual-box" onclick="openZoomModal(${evalObj.index})">
                <img src="${fileObj.url}" alt="Foto ${evalObj.index + 1}">
                <div class="photo-overlay-badge ${getBadgeClass(evalObj.badge)}">${evalObj.badge}</div>
                <div class="zoom-indicator"><i class="fa-solid fa-magnifying-glass-plus"></i></div>
            </div>
            <div class="photo-metrics-box">
                <div class="photo-metrics-header">
                    <span class="photo-title">Foto #${evalObj.index + 1}</span>
                    <span class="photo-score-label ${scoreClass}">${evalObj.score}/100</span>
                </div>
                <div class="photo-metrics-grid">
                    <div class="metric-bar-group">
                        <span class="lbl">Nitidez</span>
                        <div class="bar-box"><div class="fill ${fillClass}" style="width: ${evalObj.sharpness}%"></div></div>
                    </div>
                    <div class="metric-bar-group">
                        <span class="lbl">Iluminación</span>
                        <div class="bar-box"><div class="fill ${fillClass}" style="width: ${evalObj.lighting}%"></div></div>
                    </div>
                    <div class="metric-bar-group">
                        <span class="lbl">Encuadre</span>
                        <div class="bar-box"><div class="fill ${fillClass}" style="width: ${evalObj.framing}%"></div></div>
                    </div>
                    <div class="metric-bar-group">
                        <span class="lbl">Limpieza visual</span>
                        <div class="bar-box"><div class="fill ${fillClass}" style="width: ${evalObj.cleanliness}%"></div></div>
                    </div>
                </div>
                <p class="photo-verdict">${evalObj.verdict}</p>
            </div>
        `;
        DOM.photoAnalysisGrid.appendChild(card);
    });

    // Render missing angles checklist
    DOM.checklistContainer.innerHTML = '';
    res.missingAngles.forEach(item => {
        const itemClass = item.isMissing ? 'check-item missing' : 'check-item detected';
        const icon = item.isMissing ? 'fa-regular fa-circle-xmark' : 'fa-regular fa-circle-check';
        const badgeText = item.isMissing ? 'Ausente' : 'Ok';
        
        const row = document.createElement('div');
        row.className = itemClass;
        row.innerHTML = `
            <div class="check-label">
                <i class="${icon} check-icon"></i>
                <div>
                    <strong>${item.name}</strong>
                    <p class="input-help" style="margin-top: 2px;">${item.description}</p>
                </div>
            </div>
            <span class="check-badge">${badgeText}</span>
        `;
        DOM.checklistContainer.appendChild(row);
    });

    // Render photographer tips
    DOM.photographerTipsList.innerHTML = '';
    res.photographerTips.forEach(tip => {
        const li = document.createElement('li');
        li.textContent = tip;
        DOM.photographerTipsList.appendChild(li);
    });

    // Render Commercial Report Copywriter
    DOM.commercialSuggestedTitle.textContent = res.commercialAdvice.listingTitle;
    DOM.commercialSuggestedDesc.textContent = res.commercialAdvice.copy;

    // Render Commercial highlights
    DOM.commercialHighlightsList.innerHTML = '';
    res.commercialAdvice.highlights.forEach(high => {
        const li = document.createElement('li');
        li.textContent = high;
        DOM.commercialHighlightsList.appendChild(li);
    });

    // Render Emotional Triggers
    DOM.commercialTriggersGrid.innerHTML = '';
    res.commercialAdvice.emotionalTriggers.forEach(trig => {
        const div = document.createElement('div');
        // If trigger class or icon isn't defined, use default fallbacks
        const cls = trig.class || 'trigger-trust';
        const icon = trig.icon || 'fa-heart';
        
        div.className = `trigger-badge ${cls}`;
        div.innerHTML = `
            <i class="fa-solid ${icon}"></i>
            <strong>${trig.name}</strong>
            <span style="font-size: 0.75rem; font-weight: normal; color: var(--text-secondary); text-align: center; margin-top: 4px;">${trig.text}</span>
        `;
        DOM.commercialTriggersGrid.appendChild(div);
    });

    // Render Listing posting tips
    DOM.commercialPostingTipsList.innerHTML = '';
    res.commercialAdvice.postingTips.forEach(tip => {
        const li = document.createElement('li');
        li.textContent = tip;
        DOM.commercialPostingTipsList.appendChild(li);
    });
}

function getBadgeClass(badgeText) {
    if (badgeText === 'Portada Recomendada') return 'badge-cover';
    if (badgeText === 'Buena') return 'badge-good';
    return 'badge-replace'; // Requiere Atención
}

// Animate radial progress ring
function animateRadialScore(targetScore) {
    const circle = DOM.scoreRingProgress;
    const radius = circle.r.baseVal.value;
    const circumference = 2 * Math.PI * radius;
    
    circle.style.strokeDasharray = `${circumference}`;
    
    let currentScore = 0;
    const interval = setInterval(() => {
        if (currentScore >= targetScore) {
            clearInterval(interval);
        } else {
            currentScore++;
            DOM.scoreTextValue.textContent = currentScore;
            
            const offset = circumference - (currentScore / 100) * circumference;
            circle.style.strokeDashoffset = offset;
        }
    }, 15);
}

// --- Zoom Modal Handler ---
window.openZoomModal = function(index) {
    const res = state.analysisResults;
    const evalObj = res.photoEvaluations.find(p => p.index === index);
    const fileObj = state.files[index];
    
    if (!evalObj || !fileObj) return;

    DOM.zoomImg.src = fileObj.url;
    DOM.zoomTitle.textContent = `Fotografía #${index + 1}`;
    DOM.zoomValSharpness.textContent = `${evalObj.sharpness}/100`;
    DOM.zoomValLighting.textContent = `${evalObj.lighting}/100`;
    DOM.zoomValFraming.textContent = `${evalObj.framing}/100`;
    DOM.zoomValCleanliness.textContent = `${evalObj.cleanliness}/100`;
    DOM.zoomCommentText.textContent = evalObj.verdict;

    toggleModal(DOM.modalZoom, true);
};

// --- Clipboard Copies ---
function copyListingToClipboard() {
    const title = DOM.commercialSuggestedTitle.textContent;
    const description = DOM.commercialSuggestedDesc.textContent;
    
    const formattedText = `TÍTULO SUGERIDO:\n${title}\n\nDESCRIPCIÓN:\n${description}`;
    
    navigator.clipboard.writeText(formattedText)
        .then(() => {
            showToast('¡Texto copiado al portapapeles!');
        })
        .catch(err => {
            console.error('Error al copiar: ', err);
            alert('No se pudo copiar el texto automáticamente. Por favor selecciónalo manualmente.');
        });
}

// --- Reset Flow ---
function resetApplicationToHome() {
    // Clear state files and results
    clearAllImages();
    state.analysisResults = null;
    
    // Reset Form
    DOM.vehicleForm.reset();
    validateForm();
    
    // UI Transitions
    DOM.secResults.classList.add('hide');
    DOM.secScanning.classList.add('hide');
    DOM.secHero.classList.remove('hide');
    DOM.secWorkflow.classList.remove('hide');
    
    // Reset steps UI
    Object.values(DOM.scannerSteps).forEach((step, idx) => {
        if (idx === 0) {
            step.className = 'step';
            step.querySelector('i').className = 'fa-solid fa-spinner fa-spin';
        } else {
            step.className = 'step pending';
            step.querySelector('i').className = 'fa-regular fa-circle';
        }
    });
    DOM.scannerProgressBar.style.width = '0%';
    
    // Scroll to hero
    DOM.secHero.scrollIntoView({ behavior: 'smooth' });
}

// Start app on window load
window.addEventListener('DOMContentLoaded', init);
