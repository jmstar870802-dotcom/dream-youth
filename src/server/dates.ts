// DB의 Date 값을 화면 타입에 맞는 ISO 문자열로 바꾼다.
export const withIsoDates = <T extends { insertDate: Date; updateDate: Date }>(row: T) => ({
  ...row,
  insertDate: row.insertDate.toISOString(),
  updateDate: row.updateDate.toISOString(),
});
