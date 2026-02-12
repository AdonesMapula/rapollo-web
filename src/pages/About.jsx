import React from "react";

const About = () => {
  const sections = [
    { title: "Who We Are", body: "Rapollo is Cebu's pioneering hip-hop battle league, bringing raw and authentic rap culture to the forefront since 2010. What started as underground rap battles among friends has evolved into a movement that champions Cebuano talent and culture." },
    { title: "Our Mission", body: "Rapollo is dedicated to providing a platform for local hip-hop artists to showcase their skills, embrace their mother tongue, and elevate the VisMin rap scene. We believe in breaking barriers, creating opportunities, and fostering a community where creativity thrives." },
    { title: "Our Journey", body: "Rapollo has come a long way since its inception, growing from an underground scene into a movement that amplifies the voices of talented Cebuano artists. Through years of dedication, we've created a stronghold for hip-hop in the region." },
    { title: "Our Impact", body: "Rapollo is more than just rap battles. We celebrate all elements of hip-hop—MCing, DJing, breaking, and graffiti—by curating events that highlight these art forms. Our community has grown beyond Cebu, attracting talents from across Visayas and Mindanao." },
  ];

  return (
    <div className="min-h-screen bg-rapollo-dark text-white font-body">
      <header className="py-16 px-6 border-b border-rapollo-border">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="font-display font-bold text-3xl md:text-4xl tracking-tight text-white">Rapollo</h1>
          <p className="mt-2 text-rapollo-accent font-medium text-sm uppercase tracking-widest">UBEC City</p>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-6 py-16">
        <img src="/src/assets/aboutus.jpg" alt="About Rapollo" className="w-full rounded-xl border border-rapollo-border mb-16" />
        {sections.map(({ title, body }) => (
          <section key={title} className="mb-14">
            <h2 className="font-display font-semibold text-lg text-white mb-3">{title}</h2>
            <p className="text-white/65 leading-relaxed">{body}</p>
          </section>
        ))}
      </div>
    </div>
  );
};

export default About;
