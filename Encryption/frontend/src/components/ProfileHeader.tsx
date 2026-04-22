import { currentUser } from "../data/mockData";

export function ProfileHeader() {
  return (
    <section className="card profile-hero">
      <div className="profile-cover" />
      <div className="profile-body">
        <div className="avatar avatar-xl">{currentUser.avatar}</div>
        <div className="profile-copy">
          <span className="eyebrow">Профиль</span>
          <h1>{currentUser.fullName}</h1>
          <p>{currentUser.title}</p>
          <div className="profile-stats">
            <div>
              <strong>248</strong>
              <span>подписчиков</span>
            </div>
            <div>
              <strong>187</strong>
              <span>подписок</span>
            </div>
            <div>
              <strong>34</strong>
              <span>поста</span>
            </div>
          </div>
        </div>
        <button className="primary-button">Редактировать</button>
      </div>
    </section>
  );
}
