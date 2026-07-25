function TimelineCard({ timeline }) {

    return (
        <div className="border rounded-xl p-5">

            <h2 className="text-xl font-bold mb-4">
                Impact Timeline
            </h2>

            <div>

                <h3 className="font-semibold">
                    Day 0
                </h3>

                <p>
                    {timeline.day_0.join(", ") || "None"}
                </p>

            </div>

            <div className="mt-4">

                <h3 className="font-semibold">
                    Day 7
                </h3>

                <p>
                    {timeline.day_7.join(", ") || "None"}
                </p>

            </div>

            <div className="mt-4">

                <h3 className="font-semibold">
                    Day 30
                </h3>

                <p>
                    {timeline.day_30.join(", ") || "None"}
                </p>

            </div>

        </div>
    );
}

export default TimelineCard;