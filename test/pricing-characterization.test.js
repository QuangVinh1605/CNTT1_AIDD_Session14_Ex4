// Test bao quanh src/pricing.js: ghi lại hành vi đang có trước khi dọn, kể cả chỗ lạ (ghi lại, chưa sửa).
const test = require('node:test');
const assert = require('node:assert/strict');
const { calculatePrice, invoiceLine } = require('../src/pricing');

test('bao quanh: giặt sấy 3,5 kg và làm tròn cân lên 0,5 kg', () => {
  assert.equal(calculatePrice({ service: 'wash_dry', kg: 3.5 }), 53000);
  assert.equal(invoiceLine({ service: 'wash_dry', kg: 3.5 }), 'Giặt sấy 3,5 kg x 15.000đ = 53.000đ');
  assert.equal(calculatePrice({ service: 'wash_dry', kg: 3.6 }), 60000);
  assert.equal(invoiceLine({ service: 'wash_dry', kg: 3.6 }), 'Giặt sấy 4 kg x 15.000đ = 60.000đ');
});

test('bao quanh: mức tối thiểu của giặt sấy, giặt ủi (3 kg) và ủi (2 kg)', () => {
  assert.equal(calculatePrice({ service: 'wash_dry', kg: 2 }), 45000);
  assert.equal(invoiceLine({ service: 'wash_dry', kg: 2 }), 'Giặt sấy 3 kg x 15.000đ = 45.000đ');

  assert.equal(calculatePrice({ service: 'wash_iron', kg: 2 }), 75000);
  assert.equal(invoiceLine({ service: 'wash_iron', kg: 2 }), 'Giặt ủi 3 kg x 25.000đ = 75.000đ');

  assert.equal(calculatePrice({ service: 'iron', kg: 1.2 }), 24000);
  assert.equal(invoiceLine({ service: 'iron', kg: 1.2 }), 'Ủi 2 kg x 12.000đ = 24.000đ');
});

test('bao quanh: giặt ủi làm tròn cân 0,5 kg và tổng làm tròn nghìn gần nhất', () => {
  assert.equal(calculatePrice({ service: 'wash_iron', kg: 3.1 }), 88000);
  assert.equal(invoiceLine({ service: 'wash_iron', kg: 3.1 }), 'Giặt ủi 3,5 kg x 25.000đ = 88.000đ');

  assert.equal(calculatePrice({ service: 'wash_dry', kg: 5.5, member: true }), 74000);
  assert.equal(invoiceLine({ service: 'wash_dry', kg: 5.5, member: true }), 'Giặt sấy 5,5 kg x 15.000đ, thành viên -10% = 74.000đ');
});

test('bao quanh: gấp cộng 50% cho giặt sấy/giặt ủi/giặt khô và cộng 30% cho ủi', () => {
  assert.equal(calculatePrice({ service: 'wash_dry', kg: 4, rush: true }), 90000);
  assert.equal(invoiceLine({ service: 'wash_dry', kg: 4, rush: true }), 'Giặt sấy 4 kg x 15.000đ, gấp +50% = 90.000đ');

  assert.equal(calculatePrice({ service: 'iron', kg: 1.5, rush: true }), 31000);
  assert.equal(invoiceLine({ service: 'iron', kg: 1.5, rush: true }), 'Ủi 2 kg x 12.000đ, gấp +30% = 31.000đ');

  assert.equal(calculatePrice({ service: 'dry_clean', item_count: 2, rush: true }), 180000);
  assert.equal(invoiceLine({ service: 'dry_clean', item_count: 2, rush: true }), 'Giặt khô 2 món x 60.000đ, gấp +50% = 180.000đ');
});

test('bao quanh: giặt khô thiếu item_count trả 0 và thành viên trên 5 món/5 kg giảm 10%', () => {
  assert.equal(calculatePrice({ service: 'dry_clean' }), 0);
  assert.equal(invoiceLine({ service: 'dry_clean' }), 'Giặt khô 0 món x 60.000đ = 0đ');

  assert.equal(calculatePrice({ service: 'dry_clean', item_count: 6, member: true }), 324000);
  assert.equal(invoiceLine({ service: 'dry_clean', item_count: 6, member: true }), 'Giặt khô 6 món x 60.000đ, thành viên -10% = 324.000đ');

  assert.equal(calculatePrice({ service: 'wash_iron', kg: 6, member: true, rush: true }), 203000);
  assert.equal(invoiceLine({ service: 'wash_iron', kg: 6, member: true, rush: true }), 'Giặt ủi 6 kg x 25.000đ, thành viên -10%, gấp +50% = 203.000đ');

  assert.equal(calculatePrice({ service: 'iron', kg: 6, member: true, rush: true }), 84000);
  assert.equal(invoiceLine({ service: 'iron', kg: 6, member: true, rush: true }), 'Ủi 6 kg x 12.000đ, thành viên -10%, gấp +30% = 84.000đ');
});

test('bao quanh: thành viên đúng 5 kg hoặc 5 món chưa được giảm 10% (chỗ lạ, ghi lại, chưa sửa)', () => {
  assert.equal(calculatePrice({ service: 'wash_dry', kg: 5, member: true }), 75000);
  assert.equal(invoiceLine({ service: 'wash_dry', kg: 5, member: true }), 'Giặt sấy 5 kg x 15.000đ = 75.000đ');

  assert.equal(calculatePrice({ service: 'dry_clean', item_count: 5, member: true }), 300000);
  assert.equal(invoiceLine({ service: 'dry_clean', item_count: 5, member: true }), 'Giặt khô 5 món x 60.000đ = 300.000đ');
});

test('bao quanh: dịch vụ không có trong bảng giá trả -1 (chỗ lạ, ghi lại, chưa sửa)', () => {
  assert.equal(calculatePrice({ service: 'unknown', kg: 2 }), -1);
  assert.equal(invoiceLine({ service: 'unknown', kg: 2 }), 'Dịch vụ không rõ: unknown');
});
