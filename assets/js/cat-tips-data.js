/**
 * cat-tips-data.js — Consejos del gato consejero por tema y sección
 */
window.CAT_TIPS = {
  markov: {
    file: 'gato1.webp',
    side: 'right',
    label: 'Michi Markov',
    tips: {
      'pane-teoria': '¡Miau! En Markov el futuro solo mira el presente: revisa que cada fila de la matriz P sume exactamente 1 antes de calcular.',
      'pane-ejercicio': 'Sigue la guía paso a paso: cada número resalta la matriz o el vector que debes usar en ese momento.',
      'pane-interpretacion': 'El estado estable π no significa que nada se mueva… ¡significa que las proporciones ya no cambian con el tiempo!',
      'pane-calculadora': 'Tip felino: π(n+1) = π(n)·P. Si algo no cuadra, verifica el orden de la multiplicación fila por matriz.'
    }
  },
  transporte: {
    file: 'gato2.webp',
    side: 'left',
    label: 'Gato Vogel',
    tips: {
      'pane-teoria': 'Antes de optimizar, confirma si oferta total = demanda total. Si no balancea, hay que agregar origen o destino ficticio.',
      'pane-ejercicio': 'En Vogel mira las penalizaciones: la fila o columna con mayor castigo suele ser la que conviene asignar primero.',
      'pane-interpretacion': 'Una celda con cantidad positiva en la solución óptima indica cuánto enviar por esa ruta; las vacías quedan en cero.',
      'pane-calculadora': 'Carga el ejemplo del puerto si quieres comparar tu procedimiento con la solución ya resuelta del curso.'
    }
  },
  'prog-hub': {
    file: 'gato3.jpg',
    side: 'right',
    label: 'Gato Optimizador',
    tips: {
      hub: '¿Cuadráticos en Z? → No lineal. ¿Metas P1, P2, P3? → Por metas. ¿Unidades enteras? → Entera pura. El enunciado te dice cuál elegir.'
    }
  },
  'prog-no-lineal': {
    file: 'gato3.jpg',
    side: 'right',
    label: 'Gato Optimizador',
    tips: {
      'pane-teoria': 'En no lineal las derivadas parciales en cero encuentran candidatos… pero siempre verifica que cumplan todas las restricciones.',
      'pane-ejercicio': 'Los términos x² e y² modelan rendimientos decrecientes: producir de más empieza a restar beneficio.',
      'pane-interpretacion': 'Si el candidato cae fuera de la región factible, el óptimo puede estar en un vértice o en el borde.',
      'pane-calculadora': 'Iguala ∂Z/∂x y ∂Z/∂y a cero, resuelve el sistema y luego prueba las restricciones con tus valores.'
    }
  },
  'prog-metas': {
    file: 'gato3.jpg',
    side: 'right',
    label: 'Gato Optimizador',
    tips: {
      'pane-teoria': 'Las desviaciones d⁻ y d⁺ miden cuánto te falta o te sobra respecto a cada meta. P1 siempre pesa más que P2 y P3.',
      'pane-ejercicio': 'Minimiza primero la desviación de la meta más importante; las demás se atienden solo si no empeoran la prioridad anterior.',
      'pane-interpretacion': 'Un d⁺ > 0 en una meta de techo (como energía) indica que te pasaste del límite deseado.',
      'pane-calculadora': 'Escribe las tres ecuaciones de metas con sus d⁻ y d⁺ antes de armar la función Z lexicográfica.'
    }
  },
  'prog-entera': {
    file: 'gato3.jpg',
    side: 'right',
    label: 'Gato Optimizador',
    tips: {
      'pane-teoria': 'Entera pura = no puedes fabricar 3.7 camisas. Evalúa vértices y puntos enteros cercanos dentro de la región factible.',
      'pane-ejercicio': 'El óptimo continuo redondeado no siempre es óptimo entero: revisa todos los puntos enteros factibles del polígono.',
      'pane-interpretacion': 'Si Z(4,3) supera a los vecinos enteros, esa combinación es la mejor sin fraccionar unidades.',
      'pane-calculadora': 'Grafica mentalmente las restricciones: los candidatos suelen estar en vértices con coordenadas enteras.'
    }
  },
  spc: {
    file: 'gato4.jpg',
    side: 'left',
    label: 'Gato Control',
    tips: {
      'pane-teoria': 'Los límites de control no son especificaciones del producto: separan variación normal de señales de algo anormal.',
      'pane-ejercicio': 'A₂, D₃ y D₄ salen de la tabla según n; no los inventes: consúltalos con el tamaño de subgrupo del enunciado.',
      'pane-interpretacion': 'Si todos los puntos caen dentro de los límites, el proceso está bajo control estadístico… por ahora.',
      'pane-calculadora': 'Ingresa X̄ y R de cada muestra en parejas; un solo valor fuera de rango puede cambiar toda la conclusión.'
    }
  },
  redes: {
    file: 'gato5.jpg',
    side: 'right',
    label: 'Gato Dijkstra',
    tips: {
      'pane-teoria': 'Dijkstra responde “¿cómo voy de A a F?” Kruskal responde “¿cómo conecto todo con mínimo cable?” Son preguntas distintas.',
      'pane-ejercicio': 'Parte 1: ruta A→F. Parte 2: árbol mínimo. La guía lleva 12 pasos; no los confundas entre sí.',
      'pane-interpretacion': '9 km es el viaje puntual; 17 km es la red mínima para que todos los nodos queden enlazados.',
      'pane-calculadora': 'En Kruskal, si un arco cerraría ciclo, se descarta aunque sea corto. ¡Los gatos odiamos dar vueltas inútiles!'
    }
  },
  'monte-carlo': {
    file: 'gato6.jpg',
    side: 'left',
    label: 'Gato Aleatorio',
    tips: {
      'pane-teoria': 'Primero P(x), luego acumulada, luego rangos 1–100. Sin ese orden, los números aleatorios no saben a qué valor ir.',
      'pane-ejercicio': 'La guía detallada es la Parte A; B y C usan los mismos pasos con otros datos (mira el resumen al final).',
      'pane-interpretacion': 'Con solo 10 RN, X̄ sim puede diferir de E(X). No es error: es la variabilidad real de una muestra pequeña.',
      'pane-calculadora': 'Prueba los botones Parte A, B o C para cargar frecuencias y RN del taller de Limón al instante.'
    }
  }
};
