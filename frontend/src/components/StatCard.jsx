export default function StatCard({
    title,
    value,
    icon: Icon,
    variant = "primary",
    description
}) {

    return (
        <article className={`stat-card stat-card-${variant}`}>

            <div className="stat-card-header">

                <span className="stat-card-title">
                    {title}
                </span>

                {Icon && (
                    <div className="stat-card-icon">
                        <Icon aria-hidden="true" />
                    </div>
                )}

            </div>

            <div className="stat-card-value">
                {value}
            </div>

            {description && (
                <p className="stat-card-description">
                    {description}
                </p>
            )}

        </article>
    );
}
