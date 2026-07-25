function NarrativeCard({ narrative }) {

    return (
        <div className="border rounded-xl p-5">

            <h2 className="text-xl font-bold mb-3">
                Narrative
            </h2>

            <p>
                {narrative}
            </p>

        </div>
    );
}

export default NarrativeCard;