import React, { useEffect, useState, useMemo } from 'react';
import { View, Text, ScrollView, Pressable, Linking, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { readableTextColor } from '~/utils/contrast';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import type { RootStackParamList } from '~/types/navigation';
import useQuizz from '~/hooks/useQuizz';
import useUser from '~/hooks/useUser';
import useUserAnswers from '~/hooks/useUserAnswers';
import ProgressBar from '~/components/ProgressBar';
import storage from '~/utils/storage';
import { requestAppReviewOnce } from '~/utils/appReview';
import { SKIPPED_ANSWER_INDEX } from '~/shared/utils/score';

export const FEEDBACK_HINT_SEEN_KEY = 'question-feedback-hint-seen';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Route = RouteProp<RootStackParamList, 'Question'>;

export default function QuestionScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const insets = useSafeAreaInsets();
  // Android is edge-to-edge (SDK 54+): the bar must clear the system navigation bar (3-button nav is ~48dp).
  const bottomBarPadding = Math.max(32, insets.bottom + 12);
  const { themeId, questionId, importantOnly } = route.params;
  const { quizz } = useQuizz();
  const { user } = useUser();
  const { userAnswers, setAnswer, setImportant } = useUserAnswers();

  const theme = useMemo(
    () => quizz.find((t) => t._id === themeId) ?? { _id: '', fr: '', backgroundColor: '', questions: [] },
    [themeId, quizz],
  );
  const questions = theme.questions;
  const questionIndex = useMemo(
    () => questions.findIndex((q) => q._id === questionId),
    [questions, questionId],
  );
  const question = questions[questionIndex];

  // The current question stays in the walk even once unstarred, so it doesn't lose its place.
  const path = useMemo(() => {
    if (!importantOnly) return questions.map((q) => ({ themeId, questionId: q._id }));
    const importantIds = userAnswers.filter((a) => a.isImportant).map((a) => a.questionId);
    return quizz.flatMap((t) =>
      t.questions
        .filter((q) => q._id === questionId || importantIds.includes(q._id))
        .map((q) => ({ themeId: t._id, questionId: q._id })),
    );
  }, [importantOnly, questions, themeId, quizz, userAnswers, questionId]);
  const pathIndex = path.findIndex((q) => q.questionId === questionId);

  const [currentAnswerIndex, setCurrentAnswerIndex] = useState<number | undefined>(
    userAnswers.find((a) => a.questionId === questionId)?.answerIndex,
  );

  useEffect(() => {
    setCurrentAnswerIndex(userAnswers.find((a) => a.questionId === questionId)?.answerIndex);
  }, [questionId, userAnswers]);

  const currentAnswer = userAnswers.find((a) => a.questionId === questionId);
  // Before the question is answered, the flag waits here and goes out with the answer.
  const [pendingImportant, setPendingImportant] = useState(false);
  useEffect(() => {
    setPendingImportant(false);
  }, [questionId]);
  const isImportant = currentAnswer ? Boolean(currentAnswer.isImportant) : pendingImportant;
  const toggleImportant = async () => {
    if (!currentAnswer) return setPendingImportant(!isImportant);
    const saved = await setImportant(currentAnswer.questionId, !isImportant);
    if (!saved) Alert.alert("Non enregistré", "Vérifiez votre connexion internet et réessayez.");
  };

  const userThemes = useMemo(
    () => [...userAnswers.reduce((themes: Set<string>, answer) => themes.add(answer.themeId), new Set<string>())],
    [userAnswers],
  );
  const showResultsButton = userThemes.length > 0;

  // The hint about per-question feedback shows on the second question only,
  // once per install: the first question is for getting the hang of the quiz.
  const [showFeedbackHint, setShowFeedbackHint] = useState(false);
  useEffect(() => {
    if (questionIndex !== 1) {
      setShowFeedbackHint(false);
      return;
    }
    if (storage.getString(FEEDBACK_HINT_SEEN_KEY)) return;
    storage.set(FEEDBACK_HINT_SEEN_KEY, '1');
    setShowFeedbackHint(true);
  }, [questionIndex]);

  const goToPathQuestion = (index: number) => {
    const target = path[index];
    if (target) navigation.setParams({ ...target, importantOnly });
    else navigation.popTo('Themes');
  };
  const goToNextQuestion = () => goToPathQuestion(pathIndex + 1);
  const goToPreviousQuestion = () => goToPathQuestion(pathIndex - 1);

  const sendAnswer = async (answerIndex: number) => {
    setCurrentAnswerIndex(answerIndex);
    const finishesTheme =
      !importantOnly &&
      questionIndex === questions.length - 1 &&
      questions.every((q) => q._id === questionId || userAnswers.some((a) => a.questionId === q._id));
    const saved = await setAnswer({
      userId: user?._id ?? '',
      themeId: theme._id,
      questionId,
      answerIndex,
      ...(currentAnswer ? {} : { isImportant: pendingImportant }),
    });
    if (!saved) {
      setCurrentAnswerIndex(userAnswers.find((a) => a.questionId === questionId)?.answerIndex);
      Alert.alert(
        "Réponse non enregistrée",
        "Votre réponse n'a pas pu être enregistrée. Vérifiez votre connexion internet et réessayez.",
      );
      return;
    }
    goToNextQuestion();
    // Let the themes list settle before the OS overlays its review sheet.
    if (finishesTheme) setTimeout(requestAppReviewOnce, 800);
  };

  const openFeedback = () => navigation.navigate('Feedback', { kind: 'question', themeId, questionId });

  if (!question) return null;

  const headerTextColor = readableTextColor(theme.backgroundColor ?? '', 0.8);

  return (
    <View className="flex-1 bg-white">
      <StatusBar style={headerTextColor === '#ffffff' ? 'light' : 'dark'} />
      {/* Theme header */}
      <View
        className="flex-row items-center justify-between px-4 pb-3 pt-20"
        style={{ backgroundColor: `${theme.backgroundColor}CC` }}
      >
        <Pressable onPress={() => navigation.popTo('Themes')}>
          <Text className="text-sm" style={{ color: headerTextColor }}>‹ Thèmes</Text>
        </Pressable>
        <Text
          className="flex-1 text-center text-base font-bold"
          style={{ fontFamily: 'Merriweather_700Bold', color: headerTextColor }}
          numberOfLines={1}
        >
          {theme.fr}
        </Text>
        {showResultsButton ? (
          <Pressable onPress={() => navigation.navigate('Result', undefined)}>
            <Text className="text-sm" style={{ color: headerTextColor }}>Résultats ›</Text>
          </Pressable>
        ) : (
          <View className="w-16" />
        )}
      </View>

      {/* Question content */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 20, paddingBottom: 68 + bottomBarPadding }}
      >
        {showFeedbackHint && (
          <View className="mb-6 rounded-lg border border-yellow-300 bg-yellow-50 px-3 py-2">
            <Text className="text-xs text-yellow-900">
              Une question vous semble mal posée, ou il manque une réponse ? Vous pouvez donner votre avis sur
              chaque question, avec le lien sous les réponses.
            </Text>
          </View>
        )}

        <Text className="mb-8 text-center text-xl font-bold text-quizz-dark">
          {question.fr}
        </Text>

        {!question.help && !!question.helpUrl && (
          <Pressable
            onPress={() => Linking.openURL(question.helpUrl!)}
            hitSlop={8}
            className="-mt-4 mb-8 items-center"
          >
            <Text className="text-center text-xs text-gray-500">
              Cliquez <Text className="underline">ici</Text> pour en savoir plus
            </Text>
          </Pressable>
        )}
        {!!question.help && (
          <View className="-mt-4 mb-8 items-center">
            <Text className="text-center text-sm text-gray-600">{question.help}</Text>
            {!!question.helpUrl && (
              <Pressable onPress={() => Linking.openURL(question.helpUrl!)} hitSlop={8} className="mt-2">
                <Text className="text-center text-xs text-gray-500 underline">
                  {question.helpUrl.includes('wikipedia.org') ? "Lire l'article Wikipedia" : 'Lire la source'}
                </Text>
              </Pressable>
            )}
          </View>
        )}

        <Pressable
          onPress={toggleImportant}
          accessibilityRole="button"
          accessibilityState={{ selected: isImportant }}
          className="mb-6 flex-row items-center self-center rounded-full border px-4 py-2"
          style={{
            backgroundColor: isImportant ? '#facc15' : '#ffffff',
            borderColor: isImportant ? '#facc15' : '#d1d5db',
          }}
        >
          <Text className="mr-2 text-base" style={{ color: isImportant ? '#000000' : '#374151' }}>
            {isImportant ? '★' : '☆'}
          </Text>
          <Text
            className={`text-sm ${isImportant ? 'font-semibold' : ''}`}
            style={{ color: isImportant ? '#000000' : '#374151' }}
          >
            {isImportant ? 'Question importante pour moi' : 'Marquer comme importante pour moi'}
          </Text>
        </Pressable>

        <View className="gap-3">
          {question.answers.map((answer, index) => {
            const isSelected = currentAnswerIndex === index;
            return (
              <Pressable
                key={index}
                onPress={() => sendAnswer(index)}
                className="min-h-[56px] justify-center rounded-lg border border-gray-200 px-4 py-3"
                style={{
                  backgroundColor: isSelected ? '#111827' : '#ffffff',
                }}
              >
                <Text
                  className="text-sm"
                  style={{ color: isSelected ? '#ffffff' : '#000000' }}
                >
                  {answer}
                </Text>
              </Pressable>
            );
          })}
          <Pressable
            onPress={() => sendAnswer(SKIPPED_ANSWER_INDEX)}
            accessibilityRole="button"
            accessibilityState={{ selected: currentAnswerIndex === SKIPPED_ANSWER_INDEX }}
            className="items-center self-center rounded-lg border border-dashed px-6 py-2"
            style={{
              backgroundColor: currentAnswerIndex === SKIPPED_ANSWER_INDEX ? '#111827' : '#ffffff',
              borderColor: currentAnswerIndex === SKIPPED_ANSWER_INDEX ? '#111827' : '#d1d5db',
            }}
          >
            <Text
              className="text-sm"
              style={{ color: currentAnswerIndex === SKIPPED_ANSWER_INDEX ? '#ffffff' : '#4b5563' }}
            >
              Passer
            </Text>
            <Text
              className="text-xs"
              style={{ color: currentAnswerIndex === SKIPPED_ANSWER_INDEX ? '#e5e7eb' : '#6b7280' }}
            >
              Cette question ne comptera pas dans vos résultats
            </Text>
          </Pressable>
        </View>

        <Pressable onPress={openFeedback} hitSlop={8} className="mt-6 items-center">
          <Text className="text-xs text-gray-500 underline">Un avis sur cette question ?</Text>
        </Pressable>
      </ScrollView>

      {/* Bottom navigation bar */}
      <View
        className="absolute bottom-0 left-0 right-0 flex-row items-center bg-white px-4 pt-3 shadow-sm"
        style={{ paddingBottom: bottomBarPadding, shadowColor: '#000', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.1, shadowRadius: 3 }}
      >
        <Pressable onPress={goToPreviousQuestion} className="px-4 py-2">
          <Text className="text-2xl text-quizz-dark">‹</Text>
        </Pressable>
        <View className="mx-2 flex-1">
          <ProgressBar progress={(pathIndex + 1) / path.length} />
        </View>
        <Pressable onPress={goToNextQuestion} className="px-4 py-2">
          <Text className="text-2xl text-quizz-dark">›</Text>
        </Pressable>
      </View>
    </View>
  );
}
