// Formatting helpers shared by many components.

// rs(11999) -> "Rs. 11,999"
// toLocaleString adds thousands separators for us.
export const rs = (amount) => `Rs. ${Math.round(amount).toLocaleString('en-US')}`

// Reads a comma separated URL value into an array.
// "Printed,Solid" -> ["Printed", "Solid"], "" or null -> []
export const toList = (value) => (value ? value.split(',').filter(Boolean) : [])
