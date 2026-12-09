import { useState, type FormEvent } from "react";
import { Mail, MapPin, Phone, Send } from "lucide-react";

function Contact() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="bg-white">
      <section className="bg-slate-50 py-16 lg:py-20 text-center">
        <div className="max-w-3xl mx-auto px-6">
          <p className="text-blue-600 text-sm font-semibold mb-3">CONTACT US</p>
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-900">
            We'd Love to Hear From You.
          </h1>
          <p className="text-slate-500 mt-5 leading-7">
            Have a question, suggestion, or need help using ReGear? Send us a
            message and we'll be happy to help.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Get in Touch</h2>
          <p className="text-slate-500 mt-3 leading-7">
            Whether you're buying, selling, or simply exploring ReGear, we're
            here to make your experience better.
          </p>

          <div className="space-y-6 mt-9">
            <div className="flex items-start gap-4">
              <div className="bg-blue-50 text-blue-600 p-3 rounded-xl">
                <Mail size={22} />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Email</h3>
                <p className="text-slate-500 text-sm mt-1">
                  support@regear.com
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="bg-blue-50 text-blue-600 p-3 rounded-xl">
                <Phone size={22} />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Phone</h3>
                <p className="text-slate-500 text-sm mt-1">
                  Contact support through email.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="bg-blue-50 text-blue-600 p-3 rounded-xl">
                <MapPin size={22} />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Our Platform</h3>
                <p className="text-slate-500 text-sm mt-1">
                  Connecting buyers and sellers online.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900 mb-6">
            Send Us a Message
          </h2>

          {submitted ? (
            <div className="bg-blue-50 text-blue-700 rounded-xl p-5 text-center">
              <h3 className="font-semibold">Message submitted!</h3>
              <p className="text-sm mt-2">
                This is a frontend demo. Message delivery will be connected when
                the backend is ready.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter your name"
                  className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="Enter your email"
                  className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Subject
                </label>
                <input
                  type="text"
                  required
                  placeholder="How can we help?"
                  className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Message
                </label>
                <textarea
                  required
                  rows={5}
                  placeholder="Write your message..."
                  className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition"
              >
                Send Message
                <Send size={17} />
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

export default Contact;
