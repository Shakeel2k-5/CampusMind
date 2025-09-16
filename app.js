(function() {
	"use strict";

	// PSS-10 questions; reverse-scored: 4,5,7,8 (1-indexed)
	const QUESTIONS = [
		{ id: 1, text: "In the last month, how often have you been upset because of something that happened unexpectedly?", reverse: false },
		{ id: 2, text: "In the last month, how often have you felt that you were unable to control the important things in your life?", reverse: false },
		{ id: 3, text: "In the last month, how often have you felt nervous and stressed?", reverse: false },
		{ id: 4, text: "In the last month, how often have you felt confident about your ability to handle your personal problems?", reverse: true },
		{ id: 5, text: "In the last month, how often have you felt that things were going your way?", reverse: true },
		{ id: 6, text: "In the last month, how often have you found that you could not cope with all the things that you had to do?", reverse: false },
		{ id: 7, text: "In the last month, how often have you been able to control irritations in your life?", reverse: true },
		{ id: 8, text: "In the last month, how often have you felt that you were on top of things?", reverse: true },
		{ id: 9, text: "In the last month, how often have you been angered because of things that happened that were outside of your control?", reverse: false },
		{ id: 10, text: "In the last month, how often have you felt difficulties were piling up so high that you could not overcome them?", reverse: false }
	];

	const SCALE = [
		{ value: 0, label: "Never" },
		{ value: 1, label: "Almost never" },
		{ value: 2, label: "Sometimes" },
		{ value: 3, label: "Fairly often" },
		{ value: 4, label: "Very often" }
	];

	/**
	 * Render questions into the form
	 */
	function renderQuestions() {
		const list = document.getElementById("questions-list");
		list.innerHTML = "";

		for (const q of QUESTIONS) {
			const li = document.createElement("li");
			li.className = "question";

			const qText = document.createElement("div");
			qText.className = "q";
			qText.textContent = q.text;
			li.appendChild(qText);

			const scale = document.createElement("div");
			scale.className = "scale";

			for (const opt of SCALE) {
				const label = document.createElement("label");
				label.className = "option";
				label.setAttribute("tabindex", "0");

				const input = document.createElement("input");
				input.type = "radio";
				input.name = `q_${q.id}`;
				input.value = String(opt.value);
				input.required = true;
				input.setAttribute("aria-label", `${opt.label} for question ${q.id}`);

				const spanLabel = document.createElement("span");
				spanLabel.className = "label";
				spanLabel.textContent = opt.label;

				const hint = document.createElement("span");
				hint.className = "hint";
				hint.textContent = `${opt.value}`;

				// Manage selected styles
				input.addEventListener("change", () => {
					// Unselect other options in the same group
					for (const sibling of scale.querySelectorAll(".option")) sibling.classList.remove("selected");
					label.classList.add("selected");
				});

				label.appendChild(input);
				label.appendChild(spanLabel);
				label.appendChild(hint);
				scale.appendChild(label);
			}

			li.appendChild(scale);
			list.appendChild(li);
		}
	}

	function getFormValues(form) {
		const values = [];
		for (const q of QUESTIONS) {
			const field = form.querySelector(`input[name=\"q_${q.id}\"]:checked`);
			if (!field) return null; // not complete
			values.push(Number(field.value));
		}
		return values;
	}

	function score(values) {
		let total = 0;
		for (let i = 0; i < QUESTIONS.length; i++) {
			const q = QUESTIONS[i];
			const raw = values[i];
			const adjusted = q.reverse ? (4 - raw) : raw;
			total += adjusted;
		}
		return total; // 0-40
	}

	function classify(total) {
		// Common interpretations for PSS-10 (may vary by study):
		// 0-13 Low stress, 14-26 Moderate, 27-40 High
		if (total <= 13) return { level: "Low", color: "ok" };
		if (total <= 26) return { level: "Moderate", color: "warn" };
		return { level: "High", color: "danger" };
	}

	function recommendationsFor(level) {
		switch (level) {
			case "Low":
				return [
					"15–20 min walk outside; notice 3 things you see/hear/feel.",
					"Keep regular sleep: aim for 7–9h; same wake time daily.",
					"Block ‘focus windows’ (45–60m) and short breaks (5–10m).",
					"Stay connected: study group or a quick check-in with a friend."
				];
			case "Moderate":
				return [
					"Write a 3-item priority list for today; do the smallest first.",
					"Box breathing 4-4-4-4 for 2 minutes before studying.",
					"Pomodoro: 25m study + 5m move/eye rest; repeat 3–4 times.",
					"Limit notifications for 60–90m while working (Do Not Disturb).",
					"Talk to a peer mentor/tutor about one current obstacle."
				];
			case "High":
				return [
					"Reach out to campus counseling or a trusted staff member.",
					"Triage tasks: must-do today, postpone, delegate, or drop.",
					"5-minute grounding: name 5 sights, 4 touches, 3 sounds, 2 smells, 1 taste.",
					"Eat, hydrate, and sleep before pushing more work; rest is productive.",
					"If overwhelmed, set a 10-minute timer: one tiny step, then reassess."
				];
			default:
				return [];
		}
	}

	function showResults(total) {
		const { level, color } = classify(total);
		const scoreText = document.getElementById("score-text");
		const levelText = document.getElementById("level-text");
		const recDiv = document.getElementById("recommendations");

		scoreText.textContent = `Your PSS-10 score: ${total} / 40`;
		levelText.textContent = `Stress level: ${level}`;
		levelText.style.color = getComputedStyle(document.documentElement)
			.getPropertyValue(`--${color}`) || "inherit";

		const recs = recommendationsFor(level);
		recDiv.innerHTML = "";
		if (recs.length) {
			const ul = document.createElement("ul");
			for (const r of recs) {
				const li = document.createElement("li");
				li.textContent = r;
				ul.appendChild(li);
			}
			recDiv.appendChild(ul);
		}

		document.getElementById("results").classList.remove("hidden");
		document.getElementById("results").scrollIntoView({ behavior: "smooth", block: "start" });
	}

	function resetForm() {
		const form = document.getElementById("pss-form");
		form.reset();
		for (const el of document.querySelectorAll(".option")) el.classList.remove("selected");
		document.getElementById("results").classList.add("hidden");
	}

	function onSubmit(e) {
		e.preventDefault();
		const form = e.currentTarget;
		const values = getFormValues(form);
		if (!values) {
			alert("Please answer all questions before calculating.");
			return;
		}
		const total = score(values);
		showResults(total);
	}

	function init() {
		renderQuestions();
		const form = document.getElementById("pss-form");
		form.addEventListener("submit", onSubmit);
		document.getElementById("reset-btn").addEventListener("click", resetForm);
		document.getElementById("retest-btn").addEventListener("click", () => {
			resetForm();
			window.scrollTo({ top: 0, behavior: "smooth" });
		});
		const howBtn = document.getElementById("how-btn");
		if (howBtn) {
			howBtn.addEventListener("click", () => {
				const section = document.getElementById("how");
				if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
			});
		}
	}

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", init);
	} else {
		init();
	}
})();
