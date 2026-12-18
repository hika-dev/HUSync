// 仮の質問一覧です。公開APIと同じキーを使い、後で画面の表示部分をそのまま使えるようにします。
export const categories = [
  { id: 1, name: "授業・履修" },
  { id: 2, name: "大学生活" },
  { id: 3, name: "就職活動" },
];

export const departments = [
  { id: 1, name: "情報工学科" },
  { id: 2, name: "機械工学科" },
];

const hour = 60 * 60 * 1000;
const now = Date.now();

const questions = [
  {
    id: -1,
    category: categories[0],
    title: "おすすめの選択科目はありますか？",
    body_preview: "来年度の履修登録に向けて、先輩方の意見を聞きたいです。",
    target_department: departments[0],
    target_grades: [3, 4],
    created_at: new Date(now - hour / 2).toISOString(),
    answer_count: 3,
  },
  {
    id: -2,
    category: categories[1],
    title: "大学周辺でおすすめの飲食店を教えてください",
    body_preview: "空きコマに利用できるお店を探しています。",
    target_department: null,
    target_grades: [1, 2, 3, 4],
    created_at: new Date(now - 2 * hour).toISOString(),
    answer_count: 5,
  },
  {
    id: -3,
    category: categories[2],
    title: "インターンシップにはいつ頃から参加しましたか？",
    body_preview: "就職活動を始める時期について知りたいです。",
    target_department: null,
    target_grades: [3, 4],
    created_at: new Date(now - 5 * hour).toISOString(),
    answer_count: 2,
  },
  {
    id: -4,
    category: categories[0],
    title: "実験レポートを書く時間はどう確保していますか？",
    body_preview: "課題と両立する工夫を教えてください。",
    target_department: departments[1],
    target_grades: [2],
    created_at: new Date(now - 3 * 24 * hour).toISOString(),
    answer_count: 1,
  },
  {
    id: -5,
    category: categories[1],
    title: "落ち着いて自習できる場所はありますか？",
    body_preview: "授業の空き時間に勉強したいです。",
    target_department: null,
    target_grades: [1, 2, 3, 4],
    created_at: new Date(now - 9 * 24 * hour).toISOString(),
    answer_count: 4,
  },
  {
    id: -6,
    category: categories[2],
    title: "学内の企業説明会に参加したことはありますか？",
    body_preview: "事前準備について知りたいです。",
    target_department: null,
    target_grades: [3, 4],
    created_at: new Date(now - 21 * 24 * hour).toISOString(),
    answer_count: 0,
  },
  {
    id: -7,
    category: categories[0],
    title: "プログラミングの復習方法を教えてください",
    body_preview: "授業外で取り組みやすい方法を探しています。",
    target_department: departments[0],
    target_grades: [1, 2],
    created_at: new Date(now - 40 * 24 * hour).toISOString(),
    answer_count: 2,
  },
].map((question) => ({ ...question, is_mine: false }));

export function getHomeQuestions({ keyword, filters, sort, page, pageSize }) {
  const query = keyword.toLowerCase();
  const oldestDate = Date.now() - Number(filters.days) * 24 * hour;

  // すべての条件に一致する質問を集める。全学科の質問は任意の学科の検索に含める。
  const matchingQuestions = questions.filter((question) => {
    const text = `${question.title} ${question.body_preview}`.toLowerCase();
    const matchesDepartment = !filters.departmentId
      || question.target_department === null
      || question.target_department.id === Number(filters.departmentId);

    return text.includes(query)
      && (!filters.categoryId || question.category.id === Number(filters.categoryId))
      && matchesDepartment
      && (!filters.grade || question.target_grades.includes(Number(filters.grade)))
      && (!filters.days || Date.parse(question.created_at) >= oldestDate);
  });

  // filter が作った配列を並べ替えるので、元の仮データの順序は変わらない。
  matchingQuestions.sort((first, second) => {
    const difference = Date.parse(second.created_at) - Date.parse(first.created_at);
    return sort === "newest" ? difference : -difference;
  });

  const start = (page - 1) * pageSize;
  return {
    items: matchingQuestions.slice(start, start + pageSize),
    page,
    page_size: pageSize,
    total: matchingQuestions.length,
  };
}
