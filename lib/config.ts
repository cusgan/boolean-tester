export const IS_POSTTEST = process.env.NEXT_PUBLIC_SITE_MODE === 'posttest'
export const SITE_LABEL = IS_POSTTEST ? 'Posttest' : 'Pretest'
export const LS_KEY = IS_POSTTEST ? 'posttest_state' : 'pretest_state'
export const STUDENT_TABLE = IS_POSTTEST ? 'posttest_info' : 'student_info'
export const ANSWER_TABLES: Record<string, string> = IS_POSTTEST
  ? { '1': 'problem_1_post', '2': 'problem_2_post', '3': 'problem_3_post' }
  : { '1': 'problem_1_answers', '2': 'problem_2_answers', '3': 'problem_3_answers' }
