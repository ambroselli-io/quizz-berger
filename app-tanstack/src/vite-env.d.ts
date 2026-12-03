/// <reference types="vite/client" />

declare module '*/quizz-2027.json?help' {
  const helpById: Record<string, { help?: string; helpUrl?: string }>;
  export default helpById;
}
