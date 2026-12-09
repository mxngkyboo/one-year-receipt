// 서버: 브라우저가 "화면 주세요" 하고 부르면 public 폴더의 파일을 건네주는 프로그램
const express = require('express');

const app = express();
const PORT = 3000; // 포트 = 내 컴퓨터 안의 방 번호

// public 폴더 안의 파일(화면)을 그대로 보내 준다
app.use(express.static('public'));

app.listen(PORT, () => {
  console.log(`서버가 켜졌어요: http://localhost:${PORT}`);
});
