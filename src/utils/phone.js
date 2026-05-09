const normalizePhone = (phone) => {
  if (!phone) return null;

  // Remove spaces and plus sign
  phone = phone.replace(/\s+/g, "").replace("+", "");

  // Case 1: 2547XXXXXXXX (already correct)
  if (phone.startsWith("254") && phone.length === 12) {
    return phone;
  }

  // Case 2: 07XXXXXXXX → 2547XXXXXXXX
  if (phone.startsWith("0") && phone.length === 10) {
    return "254" + phone.slice(1);
  }

  // Case 3: 7XXXXXXXX → 2547XXXXXXXX
  if (phone.startsWith("7") && phone.length === 9) {
    return "254" + phone;
  }

  // Case 4: +2547XXXXXXXX → 2547XXXXXXXX
  if (phone.startsWith("254") && phone.length === 13) {
    return phone.slice(0);
  }

  // Invalid format
  return null;
};

module.exports = { normalizePhone };
