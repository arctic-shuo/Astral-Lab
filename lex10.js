'use strict'
words.push(...`首页|Home|ホーム|Главная|Start
主导航|Main navigation|メインナビ|Навигация|Navigation
HR 图|H–R diagram|HR 図|Диаграмма Г–Р|HR-Diagramm
温度|Temperature|温度|Температура|Temperatur
正在读取恒星星表…|Loading stars…|星表を読み込み中…|Загрузка звёзд…|Sternkatalog wird geladen…
当前筛选没有恒星|No stars match these filters|該当する恒星はありません|Нет звёзд для этих фильтров|Keine passenden Sterne
已显示|Showing|表示中|Показано|Angezeigt
导出模型 CSV|Model CSV|モデル CSV|Модель CSV|Modell-CSV
自定义模型|Custom model|調整モデル|Своя модель|Eigenes Modell
演示参数|Example values|例示値|Пример|Beispielwerte
档案参数|Archive values|資料値|Архив|Archivwerte
模拟曲线|Simulated curve|模擬曲線|Модельная кривая|Modellkurve
缺测|missing|欠測|нет данных|fehlt
小质量近似误差较大|Check small-mass assumption|低質量近似に注意|Проверьте приближение малой массы|Massennäherung prüfen
从颜色和亮度辨认恒星|Classify stars by colour and brightness|色と明るさで星を見分ける|Цвет и яркость звёзд|Farbe und Helligkeit von Sternen
从恒星的摆动寻找行星|Find planets by stellar motion|恒星の揺れで惑星を探す|Поиск планет по движению звёзд|Planeten durch Sternbewegung finden
恒星、星团与星系|Stars, clusters and galaxies|恒星、星団、銀河|Звёзды, скопления и галактики|Sterne, Sternhaufen und Galaxien
韦布与哈勃的观测影像|Webb and Hubble images|ウェッブとハッブルの観測画像|Снимки Уэбба и Хаббла|Aufnahmen von Webb und Hubble
正在读取行星星历…|Loading ephemerides…|惑星暦を読み込み中…|Загрузка эфемерид…|Ephemeriden werden geladen…
星历读取失败，请重新选择太阳系。|Ephemeris unavailable. Select Solar System to retry.|惑星暦の読み込みに失敗しました。太陽系を選び直してください。|Повторно выберите Солнечную систему для загрузки эфемерид.|Erneut Sonnensystem auswählen, um die Ephemeriden zu laden.
径向速度 (m/s)|Radial velocity (m/s)|視線速度 (m/s)|Лучевая скорость (м/с)|Radialgeschwindigkeit (m/s)
时间偏移 / 周期|Time / period|時間 / 周期|Время / период|Zeit / Periode
近星点幅角 ω|Periastron ω|近点引数 ω|Аргумент перицентра ω|Periastron ω
波长偏移 Δλ|Shift Δλ|波長変化 Δλ|Сдвиг Δλ|Verschiebung Δλ
三维定位|Locate in 3D|3D で表示|Показать в 3D|In 3D anzeigen
上一幅|Previous image|前の画像|Предыдущий снимок|Vorheriges Bild
下一幅|Next image|次の画像|Следующий снимок|Nächstes Bild
关闭|Close|閉じる|Закрыть|Schließen`.split('\n').map(l=>l.split('|')))

words.push(...`距离|Distance|距離|Расстояние|Entfernung
模型背景与适用范围|Model and limits|モデルと適用範囲|Модель и ограничения|Modell und Grenzen
氢原子电子云|Hydrogen orbitals|水素の電子雲|Орбитали водорода|Wasserstofforbitale
系外行星与凌星|Exoplanets and transits|系外惑星とトランジット|Экзопланеты и транзиты|Exoplaneten und Transits
从太阳系连续拉远到宇宙网|Zoom from the Solar System to the cosmic web|太陽系から宇宙の網まで|От Солнечной системы к космической паутине|Vom Sonnensystem zum kosmischen Netz
从光变曲线推测行星半径|Estimate a radius from a light curve|光度曲線から半径を推定|Радиус по кривой блеска|Radius aus der Lichtkurve bestimmen
从水星进动到量子纠缠|From Mercury’s precession to entanglement|水星の歳差から量子もつれまで|От прецессии Меркурия до запутанности|Von Merkurs Periheldrehung zur Verschränkung
为什么星系会弯成弧？|Why do galaxies appear as arcs?|銀河が弧を描くのはなぜ？|Почему галактики выглядят как дуги?|Warum sehen Galaxien wie Bögen aus?
谁在给遗迹供能？|What powers this remnant?|残骸のエネルギー源は？|Что питает этот остаток?|Woher kommt die Energie?
尘埃里藏着什么？|What hides in the dust?|塵の中に隠れているものは？|Что скрывает пыль?|Was verbirgt sich im Staub?
探索原理|Explore the physics|原理を見る|Изучить физику|Physik erkunden
延伸阅读|Further reading|関連資料|Литература|Weiterlesen
播放凌星|Play transit|通過を再生|Запустить транзит|Transit starten
模型凌星深度|Model depth|計算した深さ|Глубина модели|Modelltiefe
模型持续时间|Model duration|計算した時間|Длительность модели|Modelldauer
档案凌星深度|Archive depth|観測した深さ|Глубина в архиве|Archivtiefe
档案持续时间|Archive duration|観測時間|Длительность в архиве|Archivdauer
冲击参数 b|Impact parameter b|衝突係数 b|Прицельный параметр b|Stoßparameter b
半径比 Rₚ/R★|Radius ratio Rₚ/R★|半径比 Rₚ/R★|Отношение радиусов Rₚ/R★|Radienverhältnis Rₚ/R★
临边昏暗 u|Limb darkening u|周縁減光 u|Потемнение к краю u|Randverdunkelung u
时间偏移 / 半窗|Time / half-window|時間 / 半幅|Время / полуширина|Zeit / halbe Breite
档案参数与适用条件|Archive values and limits|資料と適用条件|Параметры и ограничения|Archivwerte und Grenzen
档案记录了凌星。|Transit recorded.|通過の記録あり。|Транзит зарегистрирован.|Transit verzeichnet.
档案未标注凌星，当前为几何实验。|No recorded transit. Geometry exercise.|通過記録なし。幾何モデル。|Транзит не отмечен. Геометрическая модель.|Kein Transit erfasst. Geometriemodell.
当前几何条件下没有凌星。|No transit for this geometry.|現在の配置では通過しません。|В этой конфигурации транзита нет.|Bei dieser Geometrie kein Transit.
部分参数采用演示值。|Some values are illustrative.|一部は例示値です。|Часть значений условна.|Einige Werte sind Beispiele.
导出光变曲线|Export light curve|光度曲線を書き出す|Скачать кривую|Lichtkurve exportieren
为何掠过边缘时变暗得更少？|Why is a grazing transit shallower?|端をかすめると減光が浅いのはなぜ？|Почему касательный транзит слабее?|Warum ist ein streifender Transit flacher?
横轴是 B−V 色指数，越靠右越红。绝对星等越小，位置越高。太阳只作参照，不计入样本。点击星点可查看理论黑体光谱。|B−V increases to the right as stars get redder. Brighter absolute magnitudes lie higher. The Sun is a reference outside the sample. Select a star to see its blackbody spectrum.|横軸は B−V で、右ほど赤く、上ほど絶対等級が小さくなります。太陽は参考用で集計外です。星を選ぶと黒体スペクトルを表示します。|Чем правее звезда, тем она краснее. Более яркие звёзды выше. Солнце служит ориентиром и не входит в выборку. Выберите звезду для просмотра спектра чёрного тела.|Rötere Sterne liegen weiter rechts, leuchtkräftigere weiter oben. Die Sonne dient als Referenz außerhalb der Stichprobe. Ein Klick zeigt das Schwarzkörperspektrum.
主序星主要通过核心氢聚变发光。主序带、巨星区和白矮星区由光谱型和星等粗略划分，仅供教学。参考线不代表单颗恒星的演化轨迹。|Main-sequence stars fuse hydrogen in their cores. Regions are approximate teaching guides based on spectral type and magnitude. The lines show populations, not individual tracks.|主系列星の中心では水素が核融合します。領域はスペクトル型と等級に基づく概略分類で、線は個々の星の進化経路を示しません。|В ядрах звёзд главной последовательности идёт синтез гелия из водорода. Области по спектру и величине условны. Линии показывают группы звёзд.|Hauptreihensterne fusionieren Wasserstoff im Kern. Die Bereiche nach Spektraltyp und Helligkeit sind Näherungen. Die Linien zeigen Sterngruppen.
光谱型取自 HYG。温度按 Ballesteros 关系由 B−V 估算，限于 −0.4 至 2.0，超出时不绘制色温和黑体曲线。光谱曲线展示黑体近似，不包含吸收线。|Spectral types come from HYG. Temperatures use the Ballesteros relation for −0.4 ≤ B−V ≤ 2.0. Outside this interval no temperature is inferred. The blackbody curves omit absorption lines.|スペクトル型は HYG によります。−0.4 ≤ B−V ≤ 2.0 の範囲で Ballesteros の式から温度を推定します。黒体近似には吸収線を含みません。|Спектральные классы взяты из HYG. Температура рассчитана по формуле Баллестероса при −0.4 ≤ B−V ≤ 2.0. Линии поглощения не учитываются.|Spektraltypen stammen aus HYG. Für −0,4 ≤ B−V ≤ 2,0 gilt die Temperaturnäherung nach Ballesteros. Die Schwarzkörperkurve enthält keine Absorptionslinien.
Mᵥ = mᵥ + 5 − 5 log₁₀ d，d 以秒差距计。Lᵥ/Lᵥ☉ = 10^((4.83 − Mᵥ)/2.5)。直方图统计筛选后的 V 波段相对光度，未校正消光和样本完备性。|Mᵥ = mᵥ + 5 − 5 log₁₀ d (pc). Lᵥ/Lᵥ☉ = 10^((4.83 − Mᵥ)/2.5). The histogram shows V-band luminosities without extinction or completeness corrections.|Mᵥ = mᵥ + 5 − 5 log₁₀ d (pc)。Lᵥ/Lᵥ☉ = 10^((4.83 − Mᵥ)/2.5)。V バンドの相対光度で、減光や完全性は未補正です。|Mᵥ = mᵥ + 5 − 5 log₁₀ d (пк). Lᵥ/Lᵥ☉ = 10^((4.83 − Mᵥ)/2.5). Светимость в полосе V без поправок на поглощение и полноту.|Mᵥ = mᵥ + 5 − 5 log₁₀ d (pc). Lᵥ/Lᵥ☉ = 10^((4.83 − Mᵥ)/2.5). V-Leuchtkraft ohne Korrektur für Extinktion und Vollständigkeit.
行星引力使恒星绕共同质心运动。光谱线的周期性红移和蓝移反映了恒星沿视线方向的速度。|A planet pulls its star around their common centre of mass. Alternating redshifts and blueshifts trace the star’s line-of-sight velocity.|恒星は惑星との共通重心の周りを動きます。吸収線の赤方・青方偏移は恒星の視線速度を反映します。|Звезда обращается вокруг общего с планетой центра масс. Смещения спектральных линий показывают лучевую скорость звезды.|Der Stern bewegt sich um den gemeinsamen Schwerpunkt. Rot- und Blauverschiebung zeigen seine Geschwindigkeit entlang der Sichtlinie.
曲线按单行星模型生成。近星点幅角与时间零点为演示设定。缺测时采用 K = 50 m/s、P = 4.2 d、e = 0 或 M★ = 1 M☉。|Single-planet model with illustrative periastron and time origin. Missing values use K = 50 m/s, P = 4.2 d, e = 0 or M★ = 1 M☉.|単一惑星モデルで近点引数と時刻原点は例示設定です。欠測時は K = 50 m/s、P = 4.2 d、e = 0 または M★ = 1 M☉ を使用します。|Модель с одной планетой. Аргумент перицентра и начало отсчёта условны. При пропусках используются K = 50 м/с, P = 4.2 сут, e = 0 или M★ = 1 M☉.|Einzelplanet mit beispielhaftem Periastronwinkel und Zeitnullpunkt. Ersatzwerte sind K = 50 m/s, P = 4,2 d, e = 0 oder M★ = 1 M☉.
该式假定行星质量远小于恒星质量。测得的是投影质量，需结合轨道倾角才能推算真实质量。|This assumes a planet much lighter than its star. Orbital inclination is needed to recover the true mass from the projected mass.|惑星が恒星より十分軽いと仮定します。実際の質量には軌道傾斜角が必要です。|Масса планеты считается малой по сравнению со звездой. Для истинной массы нужно знать наклонение орбиты.|Die Planetenmasse muss klein gegenüber der Sternmasse sein. Für die wahre Masse benötigt man die Bahnneigung.
热木星质量大、周期短，能让恒星的视向速度半振幅达到数百 m/s。地球让太阳产生的半振幅约为 0.09 m/s。|Hot Jupiters can generate hundreds of m/s. Earth gives the Sun a semi-amplitude of only about 0.09 m/s.|ホットジュピターでは数百 m/s に達します。地球による太陽の半振幅は約 0.09 m/s です。|У горячих юпитеров амплитуда достигает сотен м/с. Земля вызывает у Солнца лишь около 0.09 м/с.|Heiße Jupiter erreichen Hunderte m/s. Die Erde verursacht nur etwa 0,09 m/s bei der Sonne.
偏心轨道产生非对称曲线，近星点处速度变化更剧烈。调整偏心率和近星点幅角观察曲线形状变化。|Velocity changes fastest near periastron. Try changing eccentricity and the periastron angle.|近点では速度が急変します。離心率と近点引数を変えて比較しましょう。|Скорость меняется быстрее у перицентра. Измените эксцентриситет и аргумент перицентра.|Nahe dem Periastron ändert sich die Geschwindigkeit besonders schnell. Variiere Exzentrizität und Periastronwinkel.
向我们运动时光谱线蓝移，远离时红移。图中放大了移动幅度。|Approach shifts lines towards blue and recession towards red. The displayed shift is exaggerated.|接近時は青方偏移、後退時は赤方偏移です。図では変位を拡大しています。|При приближении линии сдвигаются к синему, при удалении к красному. Масштаб сдвига увеличен.|Annäherung verschiebt Linien zum Blauen, Entfernung zum Roten. Die Verschiebung wird vergrößert dargestellt.`.split('\n').map(l=>l.split('|')))

words.push(...`切换实验|Switch experiment|実験の切替|Выбор опыта|Versuch wechseln
工具|Tools|ツール|Инструменты|Werkzeuge
上一个窗口|Previous view|前の画面|Предыдущий вид|Vorige Ansicht
下一个窗口|Next view|次の画面|Следующий вид|Nächste Ansicht
观测台|Labs|実験室|Опыты|Labore
个实验|experiments|実験|опытов|Versuche
系外行星|Exoplanets|系外惑星|Экзопланеты|Exoplaneten
恒星观测|Stars|恒星観測|Звёзды|Sterne
恒星与深空|Stars & deep sky|恒星と深宇宙|Звёзды и дальний космос|Sterne und Deep Sky
凌星光变|Transit light curve|トランジット光度曲線|Кривая блеска|Transitlichtkurve
星图定位|Locate in sky|星図で表示|Найти на карте|Auf Sternkarte zeigen
从地面双钟到中子星表面|From terrestrial clocks to neutron stars|地上の時計から中性子星まで|От земных часов до нейтронных звёзд|Von Erd­uhren zu Neutronensternen
观察摆的运动与相空间|Follow a pendulum in phase space|位相空間で振り子を追う|Маятник в фазовом пространстве|Das Pendel im Phasenraum
从质子到宇宙网的连续尺度|From a proton to the cosmic web|陽子から宇宙の網へ|От протона до космической паутины|Vom Proton zum kosmischen Netz
用凌星与视向速度寻找行星|Detect planets with transits and radial velocity|通過と視線速度で惑星を探す|Поиск по транзитам и лучевым скоростям|Transits und Radialgeschwindigkeit
从星图进入赫罗图与光谱|Link a star to its H–R diagram and spectrum|星図からHR図とスペクトルへ|От карты к диаграмме Г–Р и спектру|Von der Sternkarte zum HR-Diagramm
微观世界|Microworld|ミクロの世界|Микромир|Mikrokosmos
质子|Proton|陽子|Протон|Proton
氢原子|Hydrogen|水素原子|Водород|Wasserstoff
可见光|Visible light|可視光|Видимый свет|Sichtbares Licht
微粒|Particles|微粒子|Частицы|Teilchen
地面尺度|Ground scale|地上の尺度|Земной масштаб|Am Boden
中子星尺度|Neutron star|中性子星|Нейтронная звезда|Neutronenstern
行星尺度|Planetary scale|惑星の尺度|Планета|Planetenskala
视角|Camera|視点|Ракурс|Kamera
调整视角|Adjust camera|視点の調整|Ракурс|Kamera einstellen
图层|Layers|レイヤー|Слои|Ebenen
画质与声音|Video & sound|画質と音|Графика и звук|Grafik und Ton
地面双钟|Earth clocks|地上の時計|Часы на Земле|Erd­uhren
黑洞时钟|Black hole clock|ブラックホール時計|Часы у чёрной дыры|Uhr am Horizont
引力红移|Redshift|重力赤方偏移|Красное смещение|Rotverschiebung
光线偏折|Light bending|光の偏向|Отклонение света|Lichtablenkung
引力透镜|Lensing|重力レンズ|Линза|Gravitationslinse
表面钟|Surface clock|表面の時計|Часы на звезде|Sternuhr
中子星表面钟|Neutron star clock|中性子星表面の時計|Часы на нейтронной звезде|Uhr am Neutronenstern
自由落体|Free fall|自由落下|Падение|Freier Fall
进动|Precession|歳差|Прецессия|Präzession
并合|Merger|合体|Слияние|Verschmelzung
隧穿|Tunneling|トンネル|Туннелирование|Tunneleffekt
退相干|Decoherence|デコヒーレンス|Декогеренция|Dekohärenz
不确定性|Uncertainty|不確定性|Неопределённость|Unschärfe
贝尔检验|Bell test|ベル検証|Тест Белла|Bell-Test
双生子|Twins|双子|Близнецы|Zwillinge
单摆|Pendulum|単振り子|Маятник|Pendel
开普勒轨道|Kepler orbit|ケプラー軌道|Орбита Кеплера|Keplerbahn
气体速率|Gas speeds|分子の速さ|Скорости|Gasteilchen
双钟计时|Run clocks|時計を動かす|Запуск часов|Uhren starten
沿光路回放|Trace ray|光路を再生|Показать луч|Lichtweg zeigen
暂停回放|Pause|一時停止|Пауза|Pause
继续回放|Resume|再開|Продолжить|Fortsetzen
重置本页|Reset view|この画面をリセット|Сбросить вид|Zurücksetzen
计算依据|Model and equations|計算の根拠|Модель и формулы|Modell und Formeln
两只钟的高度差 h|Height difference h|高低差 h|Перепад высот h|Höhendifferenz h
低处钟走过的时间|Time on lower clock|低い時計の経過時間|Время нижних часов|Zeit der unteren Uhr
高处钟多走的时间|Time gained at height|高い時計の進み|Опережение верхних часов|Vorsprung der oberen Uhr
远方过了 60 秒，悬停钟走过|Hovering time per 60 s at infinity|遠方の60秒に対する静止時計|Время покоящихся часов за 60 с вдали|Zeit der ruhenden Uhr pro 60 s im Unendlichen
远方过了 60 秒，表面钟走过|Surface time per 60 s at infinity|遠方の60秒に対する表面時計|Время на поверхности за 60 с вдали|Oberflächenzeit pro 60 s im Unendlichen
头顶和脚边的钟，一年能差多少？|How far apart are two clocks at head and foot height after a year?|頭と足元の時計の1年間の差は？|Насколько разойдутся часы у ног и над головой за год?|Wie weit laufen Uhren an Kopf und Fuß in einem Jahr auseinander?
黑洞质量加倍，悬停钟一定更慢吗？|Does doubling the mass always slow the hovering clock?|質量を倍にすると静止時計は必ず遅くなる？|Всегда ли удвоение массы замедляет часы?|Läuft die Uhr bei doppelter Masse immer langsamer?
一条光线能拐过 360 度吗？|Can a ray bend through more than 360°?|光は360度以上曲がる？|Может ли луч повернуть более чем на 360°?|Kann sich ein Lichtstrahl um mehr als 360° biegen?
如果把钟放到中子星表面呢？|How fast does a clock tick on a neutron star?|中性子星の表面で時計はどう進む？|Как идут часы на нейтронной звезде?|Wie läuft eine Uhr auf einem Neutronenstern?
比较运动光钟|Compare moving clocks|運動する光時計と比較|Движущиеся часы|Bewegte Lichtuhr
悬停钟与红移|Clocks and redshift|静止時計と赤方偏移|Часы и красное смещение|Uhr und Rotverschiebung
在透镜中追踪光线|Trace in the lens|レンズで光線を追う|Проследить луч|Lichtweg in der Linse
查看同一颗中子星|Explore this star|同じ中性子星を表示|Изучить звезду|Diesen Stern erkunden
碰撞参数 b / rɢ|Impact parameter b / rɢ|衝突径数 b / rɢ|Прицельный параметр b / rɢ|Stoßparameter b / rɢ
落入黑洞|Captured|捕獲|Захват|Eingefangen
低密度|Low density|低密度|Малая плотность|Dünn
参考模型|Reference|基準|Эталон|Referenz
高密度|High density|高密度|Высокая плотность|Dicht
相对论多普勒效应|Relativistic Doppler effect|相対論的ドップラー効果|Релятивистский эффект Доплера|Relativistischer Dopplereffekt
33 厘米|33 cm|33 cm|33 см|33 cm
1.70 米|1.70 m|1.70 m|1,70 м|1,70 m
10 米|10 m|10 m|10 м|10 m
甲 · 10 M☉|A · 10 M☉|A · 10 M☉|A · 10 M☉|A · 10 M☉
乙 · 20 M☉|B · 20 M☉|B · 20 M☉|B · 20 M☉|B · 20 M☉
丙 · 20 M☉|C · 20 M☉|C · 20 M☉|C · 20 M☉|C · 20 M☉
绕行|Loop|周回|Виток|Umlauf
弱场|Weak field|弱重力場|Слабое поле|Schwaches Feld`.split('\n').map(l=>l.split('|')))

words.push(...`自由振动|Free oscillation|自由振動|Свободные колебания|Freie Schwingung
阻尼振动|Damped oscillation|減衰振動|Затухание|Gedämpfte Schwingung
小角度|Small angle|小角度|Малый угол|Klein
大角度|Large angle|大角度|Большой угол|Groß
阻尼|Damping|減衰|Затухание|Dämpfung
拖动摆球改变释放角|Drag the bob to set the angle|重りをドラッグして角度を変更|Перетащите груз|Kugel ziehen
摆长 L|Length L|振り子長 L|Длина L|Länge L
初始摆角|Release angle|初期角|Угол отклонения|Anfangswinkel
阻尼系数 γ|Damping γ|減衰係数 γ|Затухание γ|Dämpfung γ
摆角 θ|Angle θ|角度 θ|Угол θ|Winkel θ
角速度 ω|Angular speed ω|角速度 ω|Угл. скорость ω|Winkelgeschw. ω
总能量 / 质量|Specific energy|比エネルギー|Уд. энергия|Spez. Energie
无阻尼周期|Undamped period|非減衰周期|Период без трения|Ungedämpfte Periode
相空间|Phase space|位相空間|Фазовая плоскость|Phasenraum
方程与条件|Equations & limits|方程式と条件|Уравнения и условия|Gleichungen und Grenzen
单步|Step|1ステップ|Шаг|Schritt
空格暂停 · 方向键单步|Space to pause · Right to step|空白で停止 · 右で進む|Пробел · Шаг вправо|Leertaste · Schritt mit →
高偏心|Eccentric|高離心率|Вытянутая|Exzentrisch
半长轴 a|Semimajor axis a|軌道長半径 a|Большая полуось a|Große Halbachse a
日心距离|Distance to star|恒星からの距離|Расстояние|Sternabstand
轨道速度|Orbital speed|軌道速度|Скорость|Bahntempo
每段扫过的面积|Area per sector|扇形面積|Площадь сектора|Sektorfläche
等时扫掠|Equal times|等時間|Равные времена|Gleiche Zeiten
解耦|Uncoupled|結合なし|Без связи|Entkoppelt
弱耦合|Weak|弱結合|Слабая|Schwach
强耦合|Strong|強結合|Сильная|Stark
耦合强度 κ|Coupling κ|結合強度 κ|Связь κ|Kopplung κ
同相频率 ω₊|In phase ω₊|同位相 ω₊|Синфазная ω₊|Gleichphasig ω₊
反相频率 ω₋|Out of phase ω₋|逆位相 ω₋|Противофаза ω₋|Gegenphasig ω₋
拍周期|Beat period|うなりの周期|Биения|Schwebungsdauer
摆角与拍频|Angles and beats|角度とうなり|Углы и биения|Winkel und Schwebung
简正模式叠加|Normal modes|基準振動|Нормальные моды|Normalmoden
拖动旋转视角|Drag to rotate|ドラッグで回転|Поворот мышью|Ziehen zum Drehen
圆周|Circle|円|Окружность|Kreis
螺旋|Helix|らせん|Спираль|Schraube
反向纵移|Reverse drift|逆方向|Обратно|Umkehren
正电荷|Positive|正電荷|Положительный|Positiv
负电荷|Negative|負電荷|Отрицательный|Negativ
磁场 B|Magnetic field B|磁場 B|Магнитное поле B|Magnetfeld B
速率 v|Speed v|速さ v|Скорость v|Tempo v
速度与磁场夹角|Pitch angle|磁場との角度|Угол с полем|Winkel zu B
荷质比绝对值|Charge/mass ratio|比電荷の絶対値|Заряд к массе|Ladung/Masse
回旋半径|Gyroradius|旋回半径|Радиус|Gyroradius
回旋周期|Gyroperiod|旋回周期|Период|Umlaufzeit
螺距（含方向）|Signed pitch|らせんのピッチ|Шаг винта|Steigung
磁力 / 质量|Force per mass|磁気力 / 質量|Сила / масса|Kraft pro Masse
垂直磁场的投影|Plane normal to B|磁場に垂直な面|Плоскость ⟂ B|Ebene senkrecht zu B
旋转线圈|Rotating coil|回転コイル|Вращение катушки|Rotierende Spule
线圈静止|Stationary coil|静止コイル|Катушка в покое|Ruhende Spule
停转|Stop|停止|Стоп|Stopp
发电|Generator|発電|Генератор|Generator
提高转速|Faster|高速|Быстрее|Schneller
线圈匝数 N|Turns N|巻数 N|Витки N|Windungen N
单匝面积|Area per turn|巻線面積|Площадь витка|Fläche je Windung
磁链 NΦ|Flux linkage NΦ|鎖交磁束 NΦ|Сцепление NΦ|Flussverkettung NΦ
感应电动势|Induced EMF|誘導起電力|ЭДС индукции|Induzierte Spannung
磁链与感应电动势|Flux linkage and EMF|鎖交磁束と起電力|Поток и ЭДС|Fluss und Spannung
电动势峰值|Peak EMF|起電力ピーク|Пиковая ЭДС|Spitzenspannung
有效值|RMS|実効値|Эфф. значение|Effektivwert
线偏振|Linear|直線偏光|Линейная|Linear
圆偏振|Circular|円偏光|Круговая|Zirkular
椭圆偏振|Elliptical|楕円偏光|Эллиптическая|Elliptisch
振幅比 Eᵧ/Eₓ|Amplitude Eᵧ/Eₓ|振幅比 Eᵧ/Eₓ|Амплитуды Eᵧ/Eₓ|Amplituden Eᵧ/Eₓ
相位差|Phase lag|位相差|Разность фаз|Phasendifferenz
检偏器方向|Analyzer axis|検光子の方向|Ось анализатора|Analysator
电场 Eₓ/E₀|Field Eₓ/E₀|電場 Eₓ/E₀|Поле Eₓ/E₀|Feld Eₓ/E₀
电场 Eᵧ/E₀|Field Eᵧ/E₀|電場 Eᵧ/E₀|Поле Eᵧ/E₀|Feld Eᵧ/E₀
透射光强占比|Transmittance|透過率|Пропускание|Transmission
弹性碰撞|Elastic collisions|弾性衝突|Упругие удары|Elastische Stöße
低温|Cold|低温|Холодный|Kalt
高温|Hot|高温|Горячий|Heiß
大样本|Large sample|多数粒子|Больше частиц|Große Probe
热能 kT|Thermal energy kT|熱エネルギー kT|Энергия kT|Energie kT
最概然速率|Most probable|最確速さ|Наиболее вероятная|Häufigstes Tempo
均方根速率|RMS speed|二乗平均平方根|Среднеквадратичная|RMS-Tempo
粒子间碰撞|Collisions|粒子間衝突|Столкновения|Teilchenstöße
总动能|Kinetic energy|全運動エネルギー|Кинетическая энергия|Kinetische Energie
三维速率分布|3D speed distribution|三次元速度分布|Распределение скоростей|Geschwindigkeiten
等温膨胀|Isothermal expansion|等温膨張|Изотерм. расширение|Isotherme Expansion
绝热膨胀|Adiabatic expansion|断熱膨張|Адиаб. расширение|Adiabate Expansion
等温压缩|Isothermal compression|等温圧縮|Изотерм. сжатие|Isotherme Kompression
绝热压缩|Adiabatic compression|断熱圧縮|Адиаб. сжатие|Adiabate Kompression
小温差|Small ΔT|小温度差|Малое ΔT|Kleines ΔT
标准循环|Standard|標準|Эталон|Standard
大温差|Large ΔT|大温度差|Большое ΔT|Großes ΔT
热源温度 Tₕ|Hot bath Tₕ|高温熱源 Tₕ|Нагреватель Tₕ|Warmbad Tₕ
冷源温度 T𝒸|Cold bath T𝒸|低温熱源 T𝒸|Холодильник T𝒸|Kaltbad T𝒸
等温膨胀比|Expansion ratio|等温膨張比|Расширение|Volumenverhältnis
热机效率|Efficiency|熱効率|КПД|Wirkungsgrad
每循环吸热|Heat in|吸熱|Подвод тепла|Wärmezufuhr
每循环放热|Heat out|放熱|Отвод тепла|Wärmeabgabe
每循环净功|Net work|正味の仕事|Работа за цикл|Kreisarbeit
压力与体积|Pressure–volume|圧力と体積|Давление и объём|Druck und Volumen
平均占据数|Mean occupation|平均占有数|Заполнение|Mittlere Besetzung
拖动探测能量|Drag to probe energy|ドラッグで探査|Выберите энергию|Energie abtasten
稀薄气体|Dilute gas|希薄気体|Разреженный|Dünnes Gas
低能态|Low energy|低エネルギー|Низкая E|Kleine E
高能端|High energy|高エネルギー|Высокая E|Hohe E
化学势 μ|Chemical potential μ|化学ポテンシャル μ|Химпотенциал μ|Chem. Potential μ
探测能量|Probe energy|測定エネルギー|Энергия|Messenergie
玻色平均占据|Bosons|ボース粒子|Бозоны|Bosonen
费米平均占据|Fermions|フェルミ粒子|Фермионы|Fermionen
经典极限|Classical limit|古典極限|Классический предел|Klassischer Grenzfall`.split('\n').map(l=>l.split('|')))

words.push(...`光速不变|Invariant light speed|光速不変|Скорость света|Lichtgeschwindigkeit
静止|At rest|静止|Покой|Ruhe
速度 β|Speed β|速度 β|Скорость β|Geschwindigkeit β
镜间距 L|Mirror spacing L|鏡の間隔 L|Расстояние L|Spiegelabstand L
光秒|light-s|光秒|св. с|Licht-s
洛伦兹因子 γ|Lorentz factor γ|ローレンツ因子 γ|Фактор Лоренца γ|Lorentzfaktor γ
静钟半周期|Rest half-period|静止時の半周期|Полупериод покоя|Halbperiode in Ruhe
动钟半周期|Moving half-period|運動時の半周期|Полупериод в движении|Bewegte Halbperiode
运动钟累计时间|Elapsed proper time|固有経過時間|Собственное время|Eigenzeit
静止光钟|Clock at rest|静止光時計|Покоящиеся часы|Ruhende Lichtuhr
运动光钟|Moving clock|運動光時計|Подвижные часы|Bewegte Lichtuhr
去程|Outbound|往路|Туда|Hinflug
返程|Return|復路|Обратно|Rückflug
拖动查看旅行进度|Drag to scrub|ドラッグで時間を変更|Проведите по графику|Zeit durch Ziehen ändern
往返十年|10 years|往復10年|10 лет|10 Jahre
近光速|Near c|光速近く|Почти c|Nahe c
近距离|Short trip|短距離|Близко|Kurz
巡航速度 β|Cruise speed β|巡航速度 β|Скорость β|Reisetempo β
单程距离 D|One-way distance D|片道距離 D|Расстояние D|Entfernung D
地球往返时间|Earth duration|地球の往復時間|Время Земли|Erdzeit
飞船往返时间|Ship duration|船の往復時間|Время корабля|Bordzeit
当前飞船固有时|Ship proper time|船の固有時|Собственное время|Eigenzeit
掉头同时性跃变|Turnaround jump|同時性の飛び|Скачок при развороте|Sprung beim Wenden
地球时刻|Earth time|地球の時刻|Время Земли|Erdzeit
飞船时刻|Ship time|船内時刻|Время корабля|Bordzeit
同时线交点|Simultaneous on Earth|地球上の同時刻|Одновременность|Gleichzeitige Erdzeit
掉头|Turn|反転|Разворот|Wende
重逢|Reunion|再会|Встреча|Rückkehr
红移|Redshift|赤方偏移|Красное смещение|Rotverschiebung
蓝移|Blueshift|青方偏移|Синее смещение|Blauverschiebung
无频移|No shift|偏移なし|Без сдвига|Keine Verschiebung
远离速度 β|Recession β|後退速度 β|Удаление β|Fluchttempo β
接收波长|Received wavelength|受信波長|Принятая волна|Empfangswellenlänge
波长比|Wavelength ratio|波長比|Отношение длин|Wellenlängenverhältnis
频率比|Frequency ratio|周波数比|Отношение частот|Frequenzverhältnis
接收方向|To observer|受信方向|К наблюдателю|Zum Beobachter
光源|Source|光源|Источник|Quelle
摆角增大，周期还相同吗？|Does the period change at larger angles?|振幅が大きくなると周期は変わる？|Зависит ли период от амплитуды?|Ändert sich die Periode mit dem Winkel?
为什么一个摆会逐渐停下，另一个却会摆起来？|Why does one pendulum stop while the other starts swinging?|一方が止まるともう一方が動き出すのはなぜ？|Почему один маятник останавливается, а другой начинает качаться?|Warum ruht ein Pendel, während das andere schwingt?
相同时间内，近日点与远日点扫过的面积相等吗？|Do equal times sweep out equal areas at both apsides?|近日点と遠日点で同じ時間に掃く面積は等しい？|Равны ли площади за одно время у перигелия и афелия?|Sind die in gleicher Zeit überstrichenen Flächen gleich groß?
让速度倾斜，圆周运动会变成什么？|What happens if the velocity tilts toward the field?|速度を磁場へ傾けると円運動はどうなる？|Как изменится орбита при наклоне скорости?|Was passiert, wenn die Geschwindigkeit zum Feld kippt?
线圈的磁通最大时，电压有多大？|What is the voltage at maximum magnetic flux?|磁束が最大のときの電圧は？|Каково напряжение при максимальном потоке?|Wie groß ist die Spannung bei maximalem Fluss?
通过检偏器后，光强如何变化？|How much light passes through the analyzer?|検光子を通る光の強度は？|Как меняется интенсивность за анализатором?|Wie viel Licht lässt der Analysator durch?
单个粒子的速率会变，整体分布呢？|Speeds change in collisions. Does the distribution change too?|粒子の速さが変わると分布はどうなる？|Скорости частиц меняются. А распределение?|Ändert sich mit dem Tempo einzelner Teilchen auch die Verteilung?
可逆热机的效率为何取决于两个热库？|Why does a reversible engine depend on both reservoirs?|可逆熱機関の効率が両熱源に依存するのはなぜ？|Как КПД зависит от обоих термостатов?|Warum hängt der Wirkungsgrad von beiden Wärmereservoirs ab?
玻色子和费米子如何占据同一能级？|How do bosons and fermions populate a given level?|同じ準位でボース粒子とフェルミ粒子の占有数は？|Как бозоны и фермионы заполняют один уровень?|Wie besetzen Bosonen und Fermionen dasselbe Niveau?
同一段实验室时间里，两束光各往返几次？|How many round trips does each beam make in the same lab time?|同じ実験室時間で各光は何往復する？|Сколько циклов совершит каждый луч за одно время?|Wie viele Umläufe schaffen beide Lichtsignale in gleicher Laborzeit?
掉头的一刻，飞船判定的地球时刻如何改变？|Which Earth time is simultaneous with the turn in each frame?|反転時に船から見た地球の同時刻はどう変わる？|Как меняется одновременное время Земли при развороте?|Welche Erdzeit ist beim Wenden jeweils gleichzeitig?
同一条谱线怎样从蓝端移向红端？|How does a spectral line move from blue to red?|スペクトル線は青から赤へどう動く？|Как линия смещается от синего к красному?|Wie wandert eine Spektrallinie von Blau zu Rot?`.split('\n').map(l=>l.split('|')))

words.push(...`当前设备使用兼容视图。|Compatibility view enabled.|互換表示を使用しています。|Включён совместимый режим.|Kompatibilitätsansicht aktiv.
入射波数 k|Incident wave number k|入射波数 k|Волновое число k|Wellenzahl k
双缝中心间距 d|Slit spacing d|スリット間隔 d|Шаг щелей d|Spaltabstand d
缝宽 a|Slit width a|スリット幅 a|Ширина щели a|Spaltbreite a
与二维波包共用 k、缝距和缝宽。此处以 sin θ 为纵轴，按单色远场双缝强度累计抽样。D 表示路径可区分度，D = 1 时只剩单缝包络。改变参数会清空计数。|The 2D wave packet shares k, slit spacing and width. Samples follow the monochromatic far-field intensity versus sin θ. With full path information (D = 1) only the single-slit envelope remains. Editing resets the count.|2次元波束と波数、スリット間隔、幅を共有します。縦軸は sin θ。単色波の遠方回折強度から標本を生成します。経路がわかると単スリットの包絡線だけが残ります。|Волновое число, ширина и шаг щелей общие с 2D-пакетом. Отсчёты по sin θ отвечают дальней зоне. При D = 1 остаётся огибающая одной щели. Изменение параметров сбрасывает счётчик.|Wellenzahl, Spaltbreite und Abstand entsprechen dem 2D-Wellenpaket. Die Treffer folgen dem monochromatischen Fernfeld über sin θ. Bei D = 1 bleibt die Einzelspalthülle. Änderungen löschen die Zählung.`.split('\n').map(l=>l.split('|')))

words.push(...`深空星图|Sky map|星図|Карта неба|Sternkarte
赫罗图与光谱|H–R & spectra|HR図と分光|Г–Р и спектры|HR & Spektren
视向速度|Radial velocity|視線速度|Лучевая скорость|Radialgeschwindigkeit`.split('\n').map(l=>l.split('|')))

words.push(...`更多|More|その他|Ещё|Mehr
等比观察|True scale|実寸比|В масштабе|Maßstab
整条轨道|Full orbit|軌道全体|Вся орбита|Ganze Bahn
图谱档案|Atlas record|図鑑を見る|Карточка атласа|Im Atlas
选择彗星|Select a comet|彗星を選択|Выбрать комету|Komet wählen
收起彗星|Hide comets|彗星を隠す|Скрыть кометы|Kometen aus
平均轨道根数|Mean elements|平均軌道要素|Средние элементы|Mittlere Elemente
近似位置|Approximate|概算位置|Приблизительно|Näherung
金线为选中的彗星轨道。日心距离按开普勒模型计算，彗尾方向为示意。|The gold line traces the selected comet. Distances follow a Keplerian model. Tails show the direction away from the Sun.|金線は選択中の彗星の軌道です。日心距離はケプラー模型で算出し、尾の向きは模式的に描いています。|Золотая линия — орбита кометы. Расстояние до Солнца вычислено по законам Кеплера, направление хвоста условно.|Gold zeigt die Kometenbahn. Die Entfernung zur Sonne folgt einem Keplermodell, die Schweifrichtung ist schematisch.
超出星历范围，行星改用平均根数。等比近景限于 1957 至 2050 年。|Outside the ephemeris range, planetary positions use mean elements. True scale covers 1957–2050.|星暦の範囲外では平均軌道要素を使います。実寸比は1957～2050年です。|Вне эфемерид используются средние элементы. Масштабные виды доступны за 1957–2050 гг.|Außerhalb der Ephemeriden gelten mittlere Bahnelemente. Maßstabsgetreue Ansichten reichen von 1957 bis 2050.
哈雷彗星|Halley|ハレー彗星|Комета Галлея|Halley
楚留莫夫–格拉西缅科彗星|Churyumov–Gerasimenko|チュリュモフ・ゲラシメンコ彗星|Чурюмова–Герасименко|Tschurjumow–Gerassimenko
恩克彗星|Encke|エンケ彗星|Комета Энке|Encke
海尔–波普彗星|Hale–Bopp|ヘール・ボップ彗星|Хейл–Бопп|Hale–Bopp
维尔特二号彗星|Wild 2|ヴィルト第2彗星|Вильд 2|Wild 2
太阳系图谱|Solar atlas|太陽系図鑑|Атлас Солнечной системы|Sonnensystematlas
观看太阳系序章|Solar prologue|太陽系の序章|Вступление|Prolog
追踪哈雷彗星|Track Halley|ハレー彗星を追跡|Комета Галлея|Halley verfolgen
等比观察土星|Saturn at true scale|土星を実寸比で見る|Сатурн в масштабе|Saturn im Maßstab`.split('\n').map(row=>row.split('|')))
words.push(['已回到星历范围内最近的日期。','Moved to the nearest date in the ephemeris.','星暦の範囲内の最も近い日付に移動しました。','Установлена ближайшая дата эфемерид.','Das nächste verfügbare Ephemeridendatum wurde gewählt.'])

words.push(...`时间轴|Time|時間軸|Время|Zeit
尺度轴|Scale|尺度軸|Масштаб|Maßstab
展开轨道|Orbit view|軌道表示|Орбиты|Bahnen
回到侧视|Side view|側面に戻る|Сбоку|Seitenansicht
`.trim().split('\n').map(s=>s.split('|')))
words.push(['观察夜面','Night side','夜側を見る','Ночная сторона','Nachtseite'],['回到日照','Sunlit view','昼側に戻る','Дневная сторона','Tagseite'])
words.push(['天体半径与距离同尺。夜灯按现代城市分布示意，随地球转动，在晨昏线附近渐隐。','Radii and distances share one scale. Modern city lights rotate with Earth and fade into daylight.','半径と距離は同じ縮尺です。現在の都市の明かりが地球とともに回転し、昼夜境界で消えていきます。','Радиусы и расстояния даны в одном масштабе. Огни современных городов вращаются вместе с Землёй и гаснут на рассвете.','Radien und Abstände haben denselben Maßstab. Heutige Stadtlichter drehen sich mit der Erde und verblassen an der Tag-Nacht-Grenze.'])
