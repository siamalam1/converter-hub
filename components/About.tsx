export default function About() {
  return (
    <section
      id="about"
      className="bg-white py-24"
    >
      <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-2 lg:items-center">
        <div>
          <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-600">
            About ConverterHub
          </span>

          <h2 className="mt-6 text-4xl font-bold text-gray-900">
            One Platform for All File Conversions
          </h2>

          <p className="mt-6 text-lg leading-8 text-gray-600">
            ConverterHub is designed to make file conversion simple, fast, and
            secure. Whether you need to convert documents, images, audio, or
            videos, our platform provides a smooth experience with a clean,
            modern interface.
          </p>

          <p className="mt-4 text-lg leading-8 text-gray-600">
            Our goal is to save your time by providing reliable online tools
            that work across all devices without unnecessary complexity.
          </p>
        </div>

        <div className="rounded-3xl bg-linear-to-br from-blue-600 to-indigo-700 p-10 text-white shadow-xl">
          <h3 className="text-3xl font-bold">
            Trusted by Thousands
          </h3>

          <p className="mt-6 leading-8 text-blue-100">
            We focus on speed, security, and user experience so you can convert
            files with confidence anytime, anywhere.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-6">
            <div>
              <h4 className="text-4xl font-bold">100+</h4>
              <p className="mt-2 text-blue-100">
                Supported Formats
              </p>
            </div>

            <div>
              <h4 className="text-4xl font-bold">99.9%</h4>
              <p className="mt-2 text-blue-100">
                Uptime
              </p>
            </div>

            <div>
              <h4 className="text-4xl font-bold">1M+</h4>
              <p className="mt-2 text-blue-100">
                Files Converted
              </p>
            </div>

            <div>
              <h4 className="text-4xl font-bold">24/7</h4>
              <p className="mt-2 text-blue-100">
                Support
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}