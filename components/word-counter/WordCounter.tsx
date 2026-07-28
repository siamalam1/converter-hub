"use client";

import {
  useMemo,
  useRef,
  useState,
} from "react";

import DetailedTextStatistics from "@/components/word-counter/DetailedTextStatistics";
import ExtractedTextPreview from "@/components/word-counter/ExtractedTextPreview";
import FileExtractionStatus from "@/components/word-counter/FileExtractionStatus";
import KeywordDensity from "@/components/word-counter/KeywordDensity";
import ReadingTimeCard from "@/components/word-counter/ReadingTimeCard";
import UploadedFileCard from "@/components/word-counter/UploadedFileCard";
import WordCounterFileUpload from "@/components/word-counter/WordCounterFileUpload";
import WordCounterInput from "@/components/word-counter/WordCounterInput";
import WordCounterSourceTabs from "@/components/word-counter/WordCounterSourceTabs";
import WordCounterSummary from "@/components/word-counter/WordCounterSummary";

import {
  extractFileText,
  getFileTextExtractionError,
} from "@/lib/file-extractors/extract-file-text";

import type {
  FileExtractionError,
  FileExtractionResult,
  FileExtractionStatus as FileExtractionStatusType,
} from "@/lib/file-extractors/file-extractor-types";

import {
  calculateKeywordDensity,
} from "@/lib/text/keyword-density";

import {
  calculateWordCounterStatistics,
  createEmptyWordCounterStatistics,
} from "@/lib/text/word-counter";

import type {
  KeywordDensityItem,
  WordCounterError,
  WordCounterSource,
  WordCounterStatistics,
} from "@/lib/text/word-counter-types";

type AnalysisResult = {
  statistics: WordCounterStatistics;
  keywords: KeywordDensityItem[];
  lexicalDiversity: number;
  syllableCount: number;
  estimatedPageCount: number;
  error: WordCounterError | null;
};

const ESTIMATED_WORDS_PER_PAGE = 500;

function isProcessingStatus(
  status: FileExtractionStatusType,
): boolean {
  return (
    status === "validating" ||
    status === "reading" ||
    status === "extracting" ||
    status === "ocr"
  );
}

function countEstimatedEnglishSyllables(
  word: string,
): number {
  const normalizedWord = word
    .toLocaleLowerCase()
    .replace(/[^a-z]/gu, "");

  if (!normalizedWord) {
    return 0;
  }

  if (
    normalizedWord.length <= 3
  ) {
    return 1;
  }

  const withoutSilentEnding =
    normalizedWord
      .replace(
        /(?:[^laeiouy]es|ed|[^laeiouy]e)$/u,
        "",
      )
      .replace(/^y/u, "");

  const vowelGroups =
    withoutSilentEnding.match(
      /[aeiouy]{1,2}/gu,
    );

  return Math.max(
    1,
    vowelGroups?.length ?? 0,
  );
}

function calculateEstimatedSyllables(
  text: string,
): number {
  const words =
    text.match(
      /[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu,
    ) ?? [];

  return words.reduce(
    (total, word) =>
      total +
      countEstimatedEnglishSyllables(
        word,
      ),
    0,
  );
}

function calculateLexicalDiversity(
  totalWords: number,
  uniqueWords: number,
): number {
  if (
    totalWords <= 0 ||
    uniqueWords <= 0
  ) {
    return 0;
  }

  return Number(
    (
      uniqueWords /
      totalWords
    ).toFixed(4),
  );
}

function calculateEstimatedPageCount(
  wordCount: number,
): number {
  if (wordCount <= 0) {
    return 0;
  }

  return Number(
    (
      wordCount /
      ESTIMATED_WORDS_PER_PAGE
    ).toFixed(2),
  );
}

function createAnalysisError(
  error: unknown,
): WordCounterError {
  if (
    error instanceof Error
  ) {
    return {
      code: "ANALYSIS_FAILED",
      message:
        "The text could not be analysed.",
      details: error.message,
    };
  }

  return {
    code: "ANALYSIS_FAILED",
    message:
      "The text could not be analysed.",
    details:
      "An unexpected text-processing error occurred.",
  };
}

function analyseCurrentText(
  text: string,
): AnalysisResult {
  if (
    text.trim().length === 0
  ) {
    return {
      statistics:
        createEmptyWordCounterStatistics(),
      keywords: [],
      lexicalDiversity: 0,
      syllableCount: 0,
      estimatedPageCount: 0,
      error: null,
    };
  }

  try {
    const statistics =
      calculateWordCounterStatistics(
        text,
      );

    const keywords =
      calculateKeywordDensity(
        text,
      );

    return {
      statistics,
      keywords,

      lexicalDiversity:
        calculateLexicalDiversity(
          statistics.words,
          statistics.uniqueWords,
        ),

      syllableCount:
        calculateEstimatedSyllables(
          text,
        ),

      estimatedPageCount:
        calculateEstimatedPageCount(
          statistics.words,
        ),

      error: null,
    };
  } catch (error) {
    return {
      statistics:
        createEmptyWordCounterStatistics(),
      keywords: [],
      lexicalDiversity: 0,
      syllableCount: 0,
      estimatedPageCount: 0,
      error:
        createAnalysisError(error),
    };
  }
}

function convertExtractionError(
  error: unknown,
): FileExtractionError {
  const resolvedError =
    getFileTextExtractionError(
      error,
    );

  return {
    code: resolvedError.code,
    message: resolvedError.message,
    details: resolvedError.details,
  };
}

export default function WordCounter() {
  const extractionRequestIdRef =
    useRef(0);

  const [
    source,
    setSource,
  ] = useState<WordCounterSource>(
    "text",
  );

  const [
    text,
    setText,
  ] = useState("");

  const [
    selectedFile,
    setSelectedFile,
  ] = useState<File | null>(
    null,
  );

  const [
    extractionStatus,
    setExtractionStatus,
  ] =
    useState<FileExtractionStatusType>(
      "idle",
    );

  const [
    extractionProgress,
    setExtractionProgress,
  ] = useState(0);

  const [
    extractionResult,
    setExtractionResult,
  ] =
    useState<FileExtractionResult | null>(
      null,
    );

  const [
    extractionError,
    setExtractionError,
  ] =
    useState<FileExtractionError | null>(
      null,
    );

  const analysis =
    useMemo(
      () =>
        analyseCurrentText(text),
      [text],
    );

  const isProcessing =
    isProcessingStatus(
      extractionStatus,
    );

  const handleSourceChange = (
    nextSource: WordCounterSource,
  ) => {
    if (
      nextSource === source ||
      isProcessing
    ) {
      return;
    }

    extractionRequestIdRef.current += 1;

    setSource(nextSource);
    setText("");
    setSelectedFile(null);
    setExtractionStatus("idle");
    setExtractionProgress(0);
    setExtractionResult(null);
    setExtractionError(null);
  };

  const handleTextChange = (
    value: string,
  ) => {
    setText(value);
  };

  const handleFileSelect = async (
    file: File,
  ) => {
    const requestId =
      extractionRequestIdRef.current +
      1;

    extractionRequestIdRef.current =
      requestId;

    setSelectedFile(file);
    setText("");
    setExtractionStatus(
      "validating",
    );
    setExtractionProgress(0);
    setExtractionResult(null);
    setExtractionError(null);

    try {
      const result =
        await extractFileText(
          file,
          {
            preserveLineBreaks: true,

            onProgress: (
              status,
              progress,
            ) => {
              if (
                extractionRequestIdRef.current !==
                requestId
              ) {
                return;
              }

              setExtractionStatus(
                status,
              );

              setExtractionProgress(
                progress ?? 0,
              );
            },
          },
        );

      if (
        extractionRequestIdRef.current !==
        requestId
      ) {
        return;
      }

      setExtractionResult(
        result,
      );

      setText(result.text);

      setExtractionStatus(
        "success",
      );

      setExtractionProgress(
        100,
      );
    } catch (error) {
      if (
        extractionRequestIdRef.current !==
        requestId
      ) {
        return;
      }

      const resolvedError =
        convertExtractionError(
          error,
        );

      setExtractionResult(
        null,
      );

      setExtractionError(
        resolvedError,
      );

      setExtractionStatus(
        "error",
      );

      setExtractionProgress(0);
    }
  };

  const handleRemoveFile = () => {
    extractionRequestIdRef.current += 1;

    setSelectedFile(null);
    setText("");
    setExtractionStatus("idle");
    setExtractionProgress(0);
    setExtractionResult(null);
    setExtractionError(null);
  };

  const keywordItems =
    analysis.keywords.map(
      (item) => ({
        word: item.keyword,
        count: item.count,
        density: item.density,
      }),
    );

  const sourceLabel =
    source === "image"
      ? "uploaded image"
      : "uploaded document";

  return (
    <div className="space-y-6">
      <WordCounterSourceTabs
        source={source}
        onSourceChange={
          handleSourceChange
        }
        disabled={isProcessing}
      />

      {source === "text" ? (
        <WordCounterInput
          text={text}
          onTextChange={
            handleTextChange
          }
          disabled={isProcessing}
        />
      ) : (
        <>
          {!selectedFile && (
            <WordCounterFileUpload
              source={source}
              onFileSelect={
                handleFileSelect
              }
              error={
                extractionError
              }
              disabled={
                isProcessing
              }
            />
          )}

          {selectedFile && (
            <>
              <UploadedFileCard
                file={selectedFile}
                status={
                  extractionStatus
                }
                progress={
                  extractionProgress
                }
                result={
                  extractionResult
                }
                error={
                  extractionError
                }
                onRemove={
                  handleRemoveFile
                }
                disabled={
                  isProcessing
                }
              />

              <FileExtractionStatus
                status={
                  extractionStatus
                }
                progress={
                  extractionProgress
                }
                result={
                  extractionResult
                }
                error={
                  extractionError
                }
              />

              <ExtractedTextPreview
                text={text}
                onTextChange={
                  handleTextChange
                }
                warnings={
                  extractionResult
                    ?.warnings ?? []
                }
                disabled={false}
                isProcessing={
                  isProcessing
                }
                sourceLabel={
                  sourceLabel
                }
              />
            </>
          )}
        </>
      )}

      {analysis.error && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4"
        >
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 text-xl"
            >
              ⚠️
            </span>

            <div>
              <p className="text-sm font-semibold text-red-950">
                {
                  analysis.error
                    .message
                }
              </p>

              {analysis.error
                .details && (
                <p className="mt-1 text-sm leading-6 text-red-800">
                  {
                    analysis.error
                      .details
                  }
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <WordCounterSummary
        wordCount={
          analysis.statistics.words
        }
        characterCount={
          analysis.statistics
            .characters
        }
        characterCountWithoutSpaces={
          analysis.statistics
            .charactersWithoutSpaces
        }
        sentenceCount={
          analysis.statistics
            .sentences
        }
        paragraphCount={
          analysis.statistics
            .paragraphs
        }
        lineCount={
          analysis.statistics.lines
        }
      />

      <ReadingTimeCard
        wordCount={
          analysis.statistics.words
        }
        readingTimeMinutes={
          analysis.statistics
            .estimatedReadingTimeMinutes
        }
        speakingTimeMinutes={
          analysis.statistics
            .estimatedSpeakingTimeMinutes
        }
        readingWordsPerMinute={
          200
        }
        speakingWordsPerMinute={
          130
        }
      />

      <DetailedTextStatistics
        averageWordLength={
          analysis.statistics
            .averageWordLength
        }
        averageSentenceLength={
          analysis.statistics
            .averageSentenceLength
        }
        longestWord={
          analysis.statistics
            .longestWord
        }
        shortestWord={
          analysis.statistics
            .shortestWord
        }
        uniqueWordCount={
          analysis.statistics
            .uniqueWords
        }
        lexicalDiversity={
          analysis.lexicalDiversity
        }
        syllableCount={
          analysis.syllableCount
        }
        estimatedPageCount={
          analysis.estimatedPageCount
        }
      />

      <KeywordDensity
        keywords={keywordItems}
        totalWordCount={
          analysis.statistics.words
        }
        maximumItems={10}
      />
    </div>
  );
}