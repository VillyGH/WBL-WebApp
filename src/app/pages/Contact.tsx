import {type ChangeEvent, type FormEvent, useEffect, useRef, useState} from "react";
import {useTranslation} from "react-i18next";
import {useApp} from "../AppContext";
import {PageHead} from "../components/Common";
import {CONTACT_ENDPOINT, MESSAGE_MAX, SITE, SOCIALS} from "../data/site";

type FieldId = "name" | "email" | "subject" | "message";
type Status = "idle" | "sending" | "sent" | "failed";

const FIELDS: FieldId[] = ["name", "email", "subject", "message"];
const LABEL = String.raw`[\p{L}\p{M}\p{N}](?:[\p{L}\p{M}\p{N}-]*[\p{L}\p{M}\p{N}])?`;
const EMAIL = new RegExp(String.raw`^[\p{L}\p{M}\p{N}.!#$%&'*+\/=?^_\x60{|}~-]+@(?:${LABEL}\.)+${LABEL}$`, "u");
const EMPTY: Record<FieldId, string> = {name: "", email: "", subject: "", message: ""};

function isValid(id: FieldId, value: string): boolean {
    const text = value.trim();
    if (!text) {
        return false;
    }
    if (id === "email") {
        return EMAIL.test(text);
    }
    return id !== "message" || text.length <= MESSAGE_MAX;
}

export function Contact() {
    const {t} = useTranslation();
    const {sky, reduced} = useApp();
    const [values, setValues] = useState(EMPTY);
    const [bad, setBad] = useState<FieldId[]>([]);
    const [status, setStatus] = useState<Status>("idle");
    const formRef = useRef<HTMLFormElement>(null);
    const sendRef = useRef<HTMLButtonElement>(null);
    const okRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (status === "sent") {
            okRef.current?.focus();
        }
    }, [status]);

    const onChange = (id: FieldId) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
        const value = e.target.value;
        setValues((current) => ({...current, [id]: value}));
        setBad((current) => current.filter((field) => field !== id || !isValid(id, value)));
    };

    const send = async (): Promise<void> => {
        try {
            const response = await fetch(CONTACT_ENDPOINT, {
                method: "POST",
                headers: {"Content-Type": "application/json", Accept: "application/json"},
                body: JSON.stringify({
                    name: values.name.trim(),
                    email: values.email.trim(),
                    subject: values.subject.trim(),
                    message: values.message.trim(),
                }),
            });
            if (!response.ok) {
                setStatus("failed");
                return;
            }
            setValues(EMPTY);
            setStatus("sent");
        } catch (_error) {
            setStatus("failed");
        }
    };

    const onSubmit = (e: FormEvent<HTMLFormElement>): void => {
        e.preventDefault();
        if (status === "sending") {
            return;
        }
        const invalid = FIELDS.filter((id) => !isValid(id, values[id]));
        setBad(invalid);
        if (invalid.length) {
            formRef.current?.querySelector<HTMLElement>(`#contact-${invalid[0]}`)?.focus();
            return;
        }
        setStatus("sending");
        const button = sendRef.current?.getBoundingClientRect();
        if (button && !reduced) {
            sky?.launch(button.left + button.width / 2, button.top + button.height / 2);
        }
        void send();
    };

    return (
        <>
            <PageHead eyebrow={t("contact.eyebrow", {count: SOCIALS.length})} title={t("contact.title")}/>
            <div className="cz-contact">
                <div className="cz-rvw" data-rv="">
                    {status === "sent" ? (
                        <div className="cz-ok" ref={okRef} tabIndex={-1}>
                            <p className="cz-eyebrow">{t("contact.sentEyebrow")}</p>
                            <h2>{t("contact.success")}</h2>
                            <button className="cz-btn" type="button" onClick={() => setStatus("idle")}>
                                {t("contact.again")}
                            </button>
                        </div>
                    ) : (
                        <form className={status === "sending" ? "cz-form cz-sending" : "cz-form"} noValidate
                              ref={formRef} onSubmit={onSubmit}>
                            {FIELDS.map((id) => {
                                const invalid = bad.includes(id);
                                const shared = {
                                    "aria-describedby": `contact-${id}-error`,
                                    "aria-invalid": invalid,
                                    id: `contact-${id}`,
                                    name: id,
                                    onChange: onChange(id),
                                    placeholder: t(`contact.fields.${id}.placeholder`),
                                    value: values[id],
                                };
                                return (
                                    <div className={invalid ? "cz-field cz-bad" : "cz-field"} key={id}>
                                        <label htmlFor={`contact-${id}`}>
                                            {t(`contact.fields.${id}.label`)}
                                            {id === "message"
                                                ? <small>{values.message.length} / {MESSAGE_MAX}</small>
                                                : null}
                                        </label>
                                        {id === "message"
                                            ? <textarea {...shared} maxLength={MESSAGE_MAX} rows={5}/>
                                            : <input {...shared} autoComplete={id === "subject" ? "off" : id}
                                                     type={id === "email" ? "email" : "text"}/>}
                                        <span className="cz-fline"/>
                                        <span aria-live="polite" className="cz-err" id={`contact-${id}-error`}>
                                            {invalid ? t(`contact.fields.${id}.error`) : ""}
                                        </span>
                                    </div>
                                );
                            })}
                            <button className="cz-btn cz-btn-main cz-send" disabled={status === "sending"}
                                    ref={sendRef} type="submit">
                                <i/><i/><i/>
                                <span>{status === "sending" ? t("contact.sending") : t("contact.send")}</span>
                            </button>
                            {status === "failed"
                                ? <p className="cz-form-error" role="alert">{t("contact.failure")}</p>
                                : null}
                        </form>
                    )}
                </div>
                <aside className="cz-side">
                    <div className="cz-rvw" data-rv="right">
                        <dl className="cz-info">
                            <div>
                                <dt>{t("contact.base")}</dt>
                                <dd>{t("site.place")}</dd>
                            </div>
                            <div>
                                <dt>{t("contact.languages")}</dt>
                                <dd>
                                    {t("contact.french")} <small>{t("contact.frenchLevel")}</small>
                                    <br/>
                                    {t("contact.english")} <small>{t("contact.englishLevel")}</small>
                                </dd>
                            </div>
                            <div>
                                <dt>{t("contact.site")}</dt>
                                <dd>{SITE}</dd>
                            </div>
                        </dl>
                    </div>
                    <div className="cz-socials">
                        {SOCIALS.map((social) => (
                            <div className="cz-rvw" data-rv="right" key={social.name}>
                                <a className="cz-social" href={social.url} rel="noopener noreferrer" target="_blank">
                                    <em>{social.short}</em>
                                    <div>
                                        <b>{social.name}</b>
                                        <span>{social.handle}</span>
                                    </div>
                                    <i aria-hidden="true">↗</i>
                                </a>
                            </div>
                        ))}
                    </div>
                </aside>
            </div>
        </>
    );
}
