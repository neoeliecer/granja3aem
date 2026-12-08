-- Granja 3AEM — Contenido inicial de ejemplo

-- ============ BITÁCORA DE CAMPO ============
INSERT OR IGNORE INTO bitacora (slug, title, category, excerpt, content, image, tags, published, created_at) VALUES (
  'siembra-asociada-milpa',
  'Siembra asociada de la milpa: las tres hermanas',
  'general',
  'Sembramos maíz, frijol y calabaza en la misma parcela para aprovechar la luz, el nitrógeno fijado y la cobertura del suelo.',
  '<h3>¿Qué hicimos?</h3><p>En la parcela norte establecimos la <strong>milpa</strong>: maíz como tutor vertical, frijol que fija nitrógeno y calabaza como cobertura rastrera que conserva la humedad e inhibe las malezas.</p><h3>Resultados observados</h3><ul><li>Menor presencia de malezas entre hileras.</li><li>Mejor conservación de la humedad del suelo tras las lluvias.</li><li>El frijol aprovecha el tutor sin insumos de cañas o tutores artificiales.</li></ul><h3>Próximos pasos</h3><p>Registrar el crecimiento semanal y evaluar la asociación con plantas repelentes alrededor del lote.</p>',
  '',
  'milpa, maiz, frijol, calabaza',
  1,
  '2026-11-28 14:00:00'
);

INSERT OR IGNORE INTO bitacora (slug, title, category, excerpt, content, image, tags, published, created_at) VALUES (
  'fauna-auxiliar-y-biocontrol',
  'Fauna auxiliar y biocontrol en el huerto',
  'general',
  'Atraemos mariquitas, crisopas y sírfidos con manzanilla, y aplicamos macerados de ajo y epazote contra plagas.',
  '<h3>Monitoreo</h3><p>Instalamos bancos de manzanilla y ruda como barreras vivas alrededor del huerto. La manzanilla atrae <strong>insectos benéficos</strong> (mariquitas, crisopas y sírfidos) que reducen los pulgones.</p><h3>Biopreparados</h3><ul><li><strong>Macerado de ajo:</strong> control de pulgones y ácaros.</li><li><strong>Extracto de epazote:</strong> mosquita blanca y gusano cogollero.</li><li><strong>Purín de ortiga:</strong> aporta nutrientes y fortalece el cultivo.</li></ul><p>Todo el proceso queda registrado aquí para comparar temporadas.</p>',
  '',
  'biocontrol, fauna auxiliar, biopreparados',
  1,
  '2026-12-01 09:30:00'
);

-- ============ TORTAS SALUDABLES ============
INSERT OR IGNORE INTO bitacora (slug, title, category, excerpt, content, image, tags, published, created_at) VALUES (
  'torta-ahuyama-saludable',
  'Torta de ahuyama saludable',
  'tortas',
  'Ahuyama fresca, aceite de oliva extra virgen, nueces y harina de linaza: un postre apto para diabéticos y sin azúcar refinada.',
  '<h3>Ingredientes</h3><ul><li>1 taza de ahuyama cocida y pisada</li><li>1/2 taza de aceite de oliva extra virgen</li><li>1 taza de nueces naturales picadas</li><li>1/2 taza de uvas pasas</li><li>1 taza de harina de linaza</li><li>1 taza de avena en hojuelas</li></ul><h3>Preparación</h3><p>Mezcla la ahuyama con el aceite de oliva hasta obtener una crema homogénea. Incorpora la avena, la linaza y las nueces. Hornea a 180&nbsp;°C por 35-40 minutos y decora con uvas pasas al final.</p><h3>Beneficios</h3><p>La ahuyama aporta fibra y betacarotenos; el AOVE aporta grasas saludables; la linaza ayuda a regular la glucosa. Es apta para personas con diabetes por no llevar azúcar refinada.</p>',
  'img/tortas/torta-ahuyama.jpg',
  'ahuyama, linaza, avena, sin azucar',
  1,
  '2026-12-02 16:00:00'
);

INSERT OR IGNORE INTO bitacora (slug, title, category, excerpt, content, image, tags, published, created_at) VALUES (
  'torta-frutos-del-monje',
  'Torta diabética de frutos del monje',
  'tortas',
  'El fruto del monje endulza naturalmente la torta sin elevar la glucosa: opción segura para dieta diabética.',
  '<h3>¿Por qué fruto del monje?</h3><p>El <strong>fruto del monje</strong> (monk fruit) endulza sin calorías ni impacto en la glucosa, por lo que permite preparar postres para personas con diabetes.</p><h3>Receta base</h3><ul><li>Harina de avena y un toque de linaza</li><li>Puré de ahuyama o manzana rallada</li><li>Edulcorante natural de fruto del monje</li><li>Nueces y canela al gusto</li></ul><p>Hornea a 175&nbsp;°C por 30 minutos y sirve tibia con frutos rojos.</p>',
  'img/tortas/torta-frutos-monje.jpg',
  'fruto del monje, diabetes, postre saludable',
  1,
  '2026-12-04 11:00:00'
);

-- ============ BLOG ============
INSERT OR IGNORE INTO blog (slug, title, excerpt, content, image, author, tags, published, created_at) VALUES (
  'que-es-la-agroecologia',
  '¿Qué es la agroecología y por qué importa?',
  'Un enfoque holístico que combina ciencia ecológica, prácticas agrícolas sustentables y un movimiento social por sistemas alimentarios equitativos.',
  '<p>La <strong>agroecología</strong> es un enfoque holístico que combina la ciencia ecológica, un conjunto de prácticas agrícolas sustentables y un movimiento social orientado a diseñar y gestionar sistemas alimentarios equitativos y sostenibles.</p><h3>Sus tres pilares</h3><ul><li><strong>Ciencia:</strong> entender las interacciones entre plantas, animales, suelo y seres humanos.</li><li><strong>Práctica:</strong> diversificar cultivos, reciclar nutrientes y fomentar la biodiversidad.</li><li><strong>Movimiento:</strong> construir sistemas alimentarios más justos para las comunidades.</li></ul><h3>En la práctica</h3><p>Reducimos la dependencia de insumos químicos sintéticos mediante la máxima diversificación de cultivos, el reciclaje intensivo de nutrientes y el fomento de la biodiversidad. En Granja 3AEM lo aplicamos en cada entrada de la bitácora.</p>',
  '',
  'Granja 3AEM',
  'agroecologia, inicio',
  1,
  '2026-12-05 08:00:00'
);
