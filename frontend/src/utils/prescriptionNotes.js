export function formatPrescriptionNotes({
  diagnosis,
  durationDays,
  instructions,
  products,
  availableProducts,
}) {
  const medications = products.map((product, index) => {
    const availableProduct = availableProducts.find(
      (item) => item.id_producto === Number.parseInt(product.id_producto, 10)
    )

    return `${index + 1}. ${availableProduct?.nombre_producto || 'Producto'}
   - Cantidad: ${product.cantidad}
   - Dosis: ${product.dosis}
   - Frecuencia: ${product.frecuencia}`
  }).join('\n\n')

  return `
PRESCRIPCIÓN MÉDICA
===================
Diagnóstico: ${diagnosis}
Duración del tratamiento: ${durationDays || 'No especificado'} días
Indicaciones: ${instructions || 'Sin indicaciones adicionales'}

MEDICAMENTOS PRESCRITOS:
${medications}
  `.trim()
}
