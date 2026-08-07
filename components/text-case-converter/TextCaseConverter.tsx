"use client";

import { useState } from "react";

import CaseActionButtons from "./CaseActionButtons";
import TextInputPanel from "./TextInputPanel";
import TextOutputPanel from "./TextOutputPanel";
import TextStatistics from "./TextStatistics";

import {
  TEXT_CASE_DEFAULT_TYPE,
  TEXT_CASE_OPTION_MAP,
} from "@/lib/text/text-case-constants";

import {
  convertTextCase,
  getTextCaseConverterError,
} from "@/lib/text/text-case-converter";

import {
  calculateTextStatistics,
  getEmptyTextStatistics,
} from "@/lib/text/text-statistics";

import type {
  TextCaseConverterState,
  TextCaseType,
} from "@/lib/text/text-case-types";

const INITIAL_CONVERTER_STATE: TextCaseConverterState = {
  status: "idle",
  inputText: "",
  outputText: "",
  selectedCase: TEXT_CASE_DEFAULT_TYPE,
  statistics: getEmptyTextStatistics(),
  error: null,
};

export default function TextCaseConverter() {
  const [
    converterState,
    setConverterState,
  ] = useState<TextCaseConverterState>(
    INITIAL_CONVERTER_STATE,
  );

  const {
    status,
    inputText,
    outputText,
    selectedCase,
    statistics,
    error,
  } = converterState;

  const selectedOption =
    TEXT_CASE_OPTION_MAP.get(
      selectedCase,
    );

  const hasInput =
    inputText.trim().length > 0;

  const hasOutput =
    outputText.length > 0;

  const handleInputChange = (
    value: string,
  ) => {
    setConverterState(
      (currentState) => ({
        ...currentState,
        status: "idle",
        inputText: value,
        outputText: "",
        statistics:
          calculateTextStatistics(
            value,
          ),
        error: null,
      }),
    );
  };

  const handleCaseSelect = (
    caseType: TextCaseType,
  ) => {
    setConverterState(
      (currentState) => ({
        ...currentState,
        status: "idle",
        selectedCase: caseType,
        outputText: "",
        error: null,
      }),
    );
  };

  const handleConvert = () => {
    try {
      const result =
        convertTextCase({
          text: inputText,
          caseType: selectedCase,
        });

      setConverterState(
        (currentState) => ({
          ...currentState,
          status: "success",
          outputText: result.output,
          error: null,
        }),
      );
    } catch (conversionError) {
      const converterError =
        getTextCaseConverterError(
          conversionError,
        );

      setConverterState(
        (currentState) => ({
          ...currentState,
          status: "error",
          outputText: "",
          error: {
            code: converterError.code,
            message:
              converterError.message,
            details:
              converterError.details,
          },
        }),
      );
    }
  };

  const handleInputClear = () => {
    setConverterState({
      ...INITIAL_CONVERTER_STATE,
    });
  };

  const handleOutputClear = () => {
    setConverterState(
      (currentState) => ({
        ...currentState,
        status: "idle",
        outputText: "",
        error: null,
      }),
    );
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-blue-100 bg-blue-50 p-5 sm:p-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-xl font-bold text-blue-700 shadow-sm"
              >
                Aa
              </span>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                  Browser-based converter
                </p>

                <h2 className="mt-1 text-lg font-semibold text-blue-950">
                  Convert text into multiple formats
                </h2>
              </div>
            </div>

            <p className="mt-4 text-sm leading-7 text-blue-900">
              Enter or paste text, choose a case format, and run the
              conversion. The text is processed locally by the
              AM Converter Tools application without requiring an external
              conversion API.
            </p>
          </div>

          <div className="rounded-xl border border-blue-200 bg-white px-4 py-3 md:w-64">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Current format
            </p>

            <p className="mt-1 break-words text-sm font-semibold text-blue-950">
              {selectedOption?.label ??
                selectedCase}
            </p>

            {selectedOption && (
              <p className="mt-1 break-all font-mono text-xs text-blue-700">
                {selectedOption.example}
              </p>
            )}
          </div>
        </div>
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <TextInputPanel
          value={inputText}
          error={error}
          onChange={
            handleInputChange
          }
          onClear={
            handleInputClear
          }
        />

        <TextOutputPanel
          value={outputText}
          selectedCase={
            selectedCase
          }
          status={status}
          onClear={
            handleOutputClear
          }
        />
      </div>

      <CaseActionButtons
        selectedCase={selectedCase}
        onCaseSelect={
          handleCaseSelect
        }
        onConvert={
          handleConvert
        }
        hasInput={hasInput}
      />

      <TextStatistics
        statistics={statistics}
        title="Input statistics"
        description="Measurements calculated from the original input text."
        sourceLabel="Input text"
      />

      <section
        aria-labelledby="text-converter-status-heading"
        className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div>
            <h2
              id="text-converter-status-heading"
              className="text-base font-semibold text-gray-950"
            >
              Conversion status
            </h2>

            <p className="mt-1 text-sm leading-6 text-gray-600">
              Review the current input and result state.
            </p>
          </div>

          <span
            className={`inline-flex w-fit items-center rounded-full border px-3 py-1.5 text-xs font-semibold ${
              status === "success"
                ? "border-green-200 bg-green-50 text-green-700"
                : status === "error"
                  ? "border-red-200 bg-red-50 text-red-700"
                  : "border-gray-200 bg-gray-50 text-gray-700"
            }`}
          >
            {status === "success"
              ? "Conversion completed"
              : status === "error"
                ? "Conversion error"
                : "Waiting for conversion"}
          </span>
        </div>

        <dl className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Input
            </dt>

            <dd className="mt-2 text-lg font-bold text-gray-950">
              {inputText.length > 0
                ? "Available"
                : "Empty"}
            </dd>
          </div>

          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Format
            </dt>

            <dd className="mt-2 break-words text-lg font-bold text-gray-950">
              {selectedOption?.label ??
                selectedCase}
            </dd>
          </div>

          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Result
            </dt>

            <dd className="mt-2 text-lg font-bold text-gray-950">
              {hasOutput
                ? "Ready"
                : "Not generated"}
            </dd>
          </div>

          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Processing
            </dt>

            <dd className="mt-2 text-lg font-bold text-gray-950">
              Local browser
            </dd>
          </div>
        </dl>
      </section>

      <section
        aria-labelledby="text-case-privacy-heading"
        className="rounded-2xl border border-green-200 bg-green-50 p-5 sm:p-6"
      >
        <div className="flex items-start gap-4">
          <span
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-xl shadow-sm"
          >
            🔒
          </span>

          <div>
            <h2
              id="text-case-privacy-heading"
              className="text-base font-semibold text-green-950"
            >
              Local text processing
            </h2>

            <p className="mt-2 text-sm leading-7 text-green-900">
              This implementation performs text conversion and
              statistics calculation in the browser. The Main
              Component does not send the input or converted output to
              an external API.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
