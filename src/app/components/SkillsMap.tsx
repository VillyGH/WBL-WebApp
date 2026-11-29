import {useTranslation} from "react-i18next";
import {vars} from "../AppContext";
import {SKILL_GROUPS} from "../data/site";
import {list} from "./Common";

type Point = [number, number];

interface Layout {
    t: Point;
    pts: Point[];
    edges: Point[];
    box: [number, number, number, number];
}

const SKY: Layout[] = [
    {t: [38, 44], pts: [[70, 108], [168, 80], [214, 152], [118, 192]], edges: [[0, 1], [1, 2], [2, 3], [3, 0]], box: [24, 22, 300, 196]},
    {t: [372, 60], pts: [[392, 104], [484, 146], [412, 196]], edges: [[0, 1], [1, 2], [2, 0]], box: [356, 38, 204, 182]},
    {t: [38, 262], pts: [[62, 336], [152, 296], [204, 372], [100, 428]], edges: [[0, 1], [1, 2], [2, 3], [3, 0]], box: [24, 240, 300, 214]},
    {t: [352, 284], pts: [[372, 326], [446, 398], [364, 438]], edges: [[0, 1], [1, 2], [2, 0]], box: [336, 262, 224, 200]},
];

const CROSSES: [Point, Point][] = [
    [SKY[0].pts[3], SKY[2].pts[1]],
    [SKY[1].pts[2], SKY[3].pts[0]],
    [SKY[0].pts[2], SKY[1].pts[0]],
    [SKY[2].pts[2], SKY[3].pts[0]],
];

export function SkillsMap() {
    const {t} = useTranslation();
    const groups = SKILL_GROUPS.slice(0, SKY.length).map((id, g) => ({
        id,
        layout: SKY[g],
        title: t(`skills.${id}.title`),
        items: list(t, `skills.${id}.items`),
    }));
    let count = 0;

    return (
        <div className="cz-hero-vis cz-vis-sec" data-rv="">
            <svg aria-hidden="true" className="cz-skymap" viewBox="0 0 560 470">
                {CROSSES.map(([a, b], i) => (
                    <line className="cz-sk-x" key={i} x1={a[0]} x2={b[0]} y1={a[1]} y2={b[1]}/>
                ))}
                {groups.map(({id, layout, title, items}) => {
                    const shown = items.slice(0, layout.pts.length);
                    const base = count;
                    count += shown.length;
                    return (
                        <g className="cz-sk-g" key={id}>
                            <rect className="cz-sk-hit" height={layout.box[3]} width={layout.box[2]} x={layout.box[0]}
                                  y={layout.box[1]}/>
                            <text className="cz-sk-t" x={layout.t[0]} y={layout.t[1]}>{title}</text>
                            {layout.edges.filter((e) => e[0] < shown.length && e[1] < shown.length).map((e, i) => (
                                <line className="cz-sk-e" key={`e${i}`} pathLength={1} style={vars({"--i": base + i})}
                                      x1={layout.pts[e[0]][0]} x2={layout.pts[e[1]][0]} y1={layout.pts[e[0]][1]}
                                      y2={layout.pts[e[1]][1]}/>
                            ))}
                            {shown.map((item, i) => {
                                const p = layout.pts[i];
                                const style = vars({"--i": base + i});
                                return [
                                    <circle className="cz-sk-h" cx={p[0]} cy={p[1]} key={`h${i}`} r={9} style={style}/>,
                                    <circle className="cz-sk-s" cx={p[0]} cy={p[1]} key={`s${i}`} r={i === 0 ? 4.2 : 3}
                                            style={style}/>,
                                    <text className="cz-sk-l" key={`l${i}`} style={style} x={p[0] + 12} y={p[1] + 4}>
                                        {item}
                                    </text>,
                                ];
                            })}
                        </g>
                    );
                })}
            </svg>
            <dl className="cz-eph">
                {groups.map(({id, title, items}) => (
                    <div className="cz-eph-r" key={id}>
                        <dt>{title}</dt>
                        <dd>
                            <ul className="cz-tags">
                                {items.map((item) => <li key={item}>{item}</li>)}
                            </ul>
                        </dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}
