// 방문 기록: 방문자(하루 단위 익명 해시)당 하루 1행. IP 원문은 저장하지 않음.
exports.up = async function(knex) {
  if (!(await knex.schema.hasTable('visits'))) {
    await knex.schema.createTable('visits', (t) => {
      t.increments('id').primary();
      t.string('day', 10).notNullable();       // KST YYYY-MM-DD
      t.string('visitor', 32).notNullable();   // sha256(day+ip+ua+secret) 앞 32자, 날마다 바뀜
      t.string('source', 16).notNullable();    // blog | sns | kakao | search | direct | other
      t.string('path', 255);
      t.timestamps(true, true);
      t.unique(['day', 'visitor']);
      t.index('day');
    });
  }
};

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('visits');
};
