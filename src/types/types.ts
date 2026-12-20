export interface UserData {
  id: number; //유저  No.
  userId : string; // 유저 아이디
  password : string; //페스워드
  userName: string; // 유저 이름
  birthday: string; // 생년월일
  phone: string | null; // 연락처
  mngrSe: string; //관리자 구분
  gender: string | null; // 성별
  school: string | null; // 학교
  grade: string | null; // 학년
  class: string | null; // 반
  parentsPhone: string | null; // 부모연락처
  address: string | null; // 주소
  leader: string | null; // 인도자
  teacher: string | null; // 선생님(id)
  registrDate: string | null; // 등록일
  useYn: string; // 사용여부
  insertId: string | null; // 입력ID
  insertDate: string | null; // 입력시간
  updateId: string | null; // 수정ID
  updateDate: string | null; // 수정시간
}

export interface cellMember{
  id : number;
  memberId : number;
  memberNm : string;
  birthday: string;
  mobile : string;
  bigo : string;
}

export interface CellReportMasterData{
  reportNo : number;
  weeks : number;
  id : number;
  writeDt : string;
  meetingPlace : string;
  bigoMaster : string;
}

export interface CellReportDetailData{
  reportNo : number;
  weeks : number;
  id : number;
  memberId : number;
  memberNm : string;
  wesDay : boolean;
  sundayAf : boolean;
  sundayNt  : boolean;
  cellMeeting : boolean;
  bigo : string;
}

export interface CodeMaster{
  cdField : string; // 코드
  nmField : string; // 코드이름
  insertId : string; // 입력ID
  insertDate : string; // 입력시간
  updateId : string | null; // 수정ID
  updateDate : string; // 수정시간
}

export interface CodeDetail{
  cdField : string; // 코드마스터
  cdSysDef : string; // 코드
  nmSysDef : string; // 코드명
  cdConn1 : string | null; // 코드연결1
  cdConn2 : string | null; // 코드연결2
  cdConn3 : string | null; // 코드연결3
  insertId : string; // 입력ID
  insertDate : string; // 입력시간
  updateId : string | null; // 수정ID
  updateDate : string; // 수정시간
}

export interface ClassInfo{
  classId : string; // 반ID
  className : string; // 반명
  insertId : string; // 입력ID
  insertDate : string; // 입력시간
  updateId : string | null; // 수정ID
  updateDate : string; // 수정시간
}

export interface AttendDetail{
  id : number; // 출석id
  classId : string; // 반ID
  memberId : number; // 학생(Member) id
  attendYn : string; // 출석여부
  bigo : string | null; // 비고
  insertId : string; // 입력ID
  insertDate : string; // 입력시간
  updateId : string | null; // 수정ID
  updateDate : string | null; // 수정시간
}

export interface AttendMaster{
  id : number; // 출석id
  classId : string; // 반ID
  attendDate : string; // 출석일자
  bigo : string | null; // 비고
  insertId : string; // 입력ID
  insertDate : string; // 입력시간
  updateId : string | null; // 수정ID
  updateDate : string | null; // 수정시간
  attendDetail : AttendDetail[];
}
