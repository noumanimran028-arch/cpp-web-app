export default function Spinner({ text = "Loading..." }) {
    return (
        <div className="nx-spinner-wrap">
            <div className="nx-spinner" />
            {text && <span className="nx-spinner-text">{text}</span>}
        </div>
    );
}