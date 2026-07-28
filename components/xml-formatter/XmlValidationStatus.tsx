import type {
  XmlParserResult,
  XmlValidationStatus as XmlValidationStatusValue,
} from "@/lib/xml/xml-formatter-types";

type XmlValidationStatusProps = {
  status: XmlValidationStatusValue;
  parserResult: XmlParserResult | null;
};

type ValidParserResult = Extract<
  XmlParserResult,
  {
    success: true;
  }
>;

type InvalidParserResult = Extract<
  XmlParserResult,
  {
    success: false;
  }
>;

function IdleStatus() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gray-100 text-2xl">
          <span aria-hidden="true">
            📄
          </span>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Validation status
          </p>

          <h2 className="mt-1 text-lg font-semibold text-gray-950">
            XML has not been validated
          </h2>

          <p className="mt-1 text-sm leading-6 text-gray-600">
            Add XML content and run the
            formatter to check its syntax
            and document structure.
          </p>
        </div>
      </div>
    </div>
  );
}

function ValidatingStatus() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-2xl border border-blue-200 bg-blue-50 p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-start gap-4">
        <span
          aria-hidden="true"
          className="mt-1 inline-block h-7 w-7 shrink-0 animate-spin rounded-full border-2 border-blue-200 border-t-blue-600"
        />

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
            Validation status
          </p>

          <h2 className="mt-1 text-lg font-semibold text-blue-950">
            Validating XML
          </h2>

          <p className="mt-1 text-sm leading-6 text-blue-800">
            Checking XML syntax, root
            structure, declaration, DOCTYPE
            and namespace information.
          </p>
        </div>
      </div>
    </div>
  );
}

function ValidStatus({
  parserResult,
}: {
  parserResult: ValidParserResult;
}) {
  const {
    documentInformation,
  } = parserResult;

  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-2xl">
          <span aria-hidden="true">
            ✅
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
            Validation status
          </p>

          <h2 className="mt-1 text-lg font-semibold text-emerald-950">
            Valid XML document
          </h2>

          <p className="mt-1 text-sm leading-6 text-emerald-800">
            The document passed strict XML
            parsing and is ready for
            formatting, analysis and tree
            inspection.
          </p>
        </div>
      </div>

      <dl className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-emerald-200 bg-white px-4 py-4">
          <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Root element
          </dt>

          <dd className="mt-2 break-all font-mono text-sm font-semibold text-gray-950">
            {documentInformation.rootElementName ||
              "Unknown"}
          </dd>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-white px-4 py-4">
          <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            XML declaration
          </dt>

          <dd className="mt-2 text-sm font-semibold text-gray-950">
            {documentInformation.hasXmlDeclaration
              ? "Present"
              : "Not present"}
          </dd>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-white px-4 py-4">
          <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            DOCTYPE
          </dt>

          <dd className="mt-2 break-all text-sm font-semibold text-gray-950">
            {documentInformation.hasDoctype
              ? documentInformation.doctypeName ||
                "Present"
              : "Not present"}
          </dd>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-white px-4 py-4">
          <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Namespaces
          </dt>

          <dd className="mt-2 text-sm font-semibold text-gray-950">
            {documentInformation.namespaceUris.length.toLocaleString()}
          </dd>
        </div>
      </dl>

      {documentInformation.hasXmlDeclaration && (
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-emerald-200 bg-white px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Version
            </p>

            <p className="mt-1 text-sm font-semibold text-gray-950">
              {documentInformation.xmlVersion ||
                "Unknown"}
            </p>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-white px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Encoding
            </p>

            <p className="mt-1 text-sm font-semibold text-gray-950">
              {documentInformation.encoding ||
                "Not specified"}
            </p>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-white px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Standalone
            </p>

            <p className="mt-1 text-sm font-semibold text-gray-950">
              {documentInformation.standalone ||
                "Not specified"}
            </p>
          </div>
        </div>
      )}

      {documentInformation.namespaceUris.length >
        0 && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-white px-4 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Detected namespace URIs
          </p>

          <ul className="mt-3 space-y-2">
            {documentInformation.namespaceUris.map(
              (namespaceUri) => (
                <li
                  key={namespaceUri}
                  className="break-all rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 font-mono text-xs leading-6 text-gray-700"
                >
                  {namespaceUri}
                </li>
              ),
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

function InvalidStatus({
  parserResult,
}: {
  parserResult: InvalidParserResult;
}) {
  const {
    error,
  } = parserResult;

  return (
    <div
      role="alert"
      className="rounded-2xl border border-red-200 bg-red-50 p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-2xl">
          <span aria-hidden="true">
            ❌
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-red-700">
            Validation status
          </p>

          <h2 className="mt-1 text-lg font-semibold text-red-950">
            Invalid XML document
          </h2>

          <p className="mt-1 text-sm leading-6 text-red-800">
            {error.message}
          </p>

          {error.details && (
            <p className="mt-2 wrap-break-word text-sm leading-6 text-red-800">
              {error.details}
            </p>
          )}
        </div>
      </div>

      <dl className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-red-200 bg-white px-4 py-4">
          <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Error code
          </dt>

          <dd className="mt-2 break-all font-mono text-sm font-semibold text-red-950">
            {error.code}
          </dd>
        </div>

        <div className="rounded-xl border border-red-200 bg-white px-4 py-4">
          <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Line
          </dt>

          <dd className="mt-2 text-sm font-semibold text-red-950">
            {error.line ??
              "Unavailable"}
          </dd>
        </div>

        <div className="rounded-xl border border-red-200 bg-white px-4 py-4">
          <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Column
          </dt>

          <dd className="mt-2 text-sm font-semibold text-red-950">
            {error.column ??
              "Unavailable"}
          </dd>
        </div>

        <div className="rounded-xl border border-red-200 bg-white px-4 py-4">
          <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Character position
          </dt>

          <dd className="mt-2 text-sm font-semibold text-red-950">
            {error.position ??
              "Unavailable"}
          </dd>
        </div>
      </dl>

      {error.snippet && (
        <div className="mt-5 overflow-hidden rounded-2xl border border-gray-800 bg-gray-950">
          <div className="border-b border-gray-800 px-4 py-3">
            <p className="text-sm font-semibold text-white">
              Nearby XML
            </p>

            <p className="mt-1 text-xs text-gray-400">
              Review the area around the
              parser error.
            </p>
          </div>

          <pre className="max-h-80 overflow-auto px-4 py-4 font-mono text-sm leading-7 text-gray-100">
            <code>
              {error.snippet}

              {error.pointerLine
                ? `\n${error.pointerLine}`
                : ""}
            </code>
          </pre>
        </div>
      )}

      <div className="mt-5 rounded-xl border border-red-200 bg-white px-4 py-4">
        <p className="text-sm font-semibold text-red-950">
          Common XML problems
        </p>

        <p className="mt-1 text-sm leading-6 text-red-800">
          Check mismatched or unclosed tags,
          missing attribute quotes, invalid
          entity references, duplicate
          attributes and multiple root
          elements.
        </p>
      </div>
    </div>
  );
}

export default function XmlValidationStatus({
  status,
  parserResult,
}: XmlValidationStatusProps) {
  if (status === "validating") {
    return <ValidatingStatus />;
  }

  if (
    status === "valid" &&
    parserResult?.success
  ) {
    return (
      <ValidStatus
        parserResult={parserResult}
      />
    );
  }

  if (
    status === "invalid" &&
    parserResult &&
    !parserResult.success
  ) {
    return (
      <InvalidStatus
        parserResult={parserResult}
      />
    );
  }

  return <IdleStatus />;
}