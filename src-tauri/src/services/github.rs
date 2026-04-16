use crate::models::RepoInfo;
use octocrab::Octocrab;

async fn get_client() -> Result<Octocrab, Box<dyn std::error::Error>> {
    let token = get_gh_token().await?;
    let client = Octocrab::builder()
        .personal_token(token)
        .build()?;
    Ok(client)
}

async fn get_gh_token() -> Result<String, Box<dyn std::error::Error>> {
    let output = tokio::process::Command::new("gh")
        .args(["auth", "token"])
        .output()
        .await?;
    if !output.status.success() {
        return Err("gh auth token failed — make sure you're logged in with `gh auth login`".into());
    }
    let token = String::from_utf8(output.stdout)?.trim().to_string();
    if token.is_empty() {
        return Err("empty token from gh auth".into());
    }
    Ok(token)
}

pub async fn list_orgs() -> Result<Vec<String>, Box<dyn std::error::Error>> {
    let client = get_client().await?;
    let mut page = 1u8;
    let mut all_orgs = Vec::new();
    loop {
        let orgs = client.current()
            .list_org_memberships_for_authenticated_user()
            .per_page(100)
            .page(page)
            .send()
            .await?;
        if orgs.items.is_empty() {
            break;
        }
        for org in &orgs.items {
            all_orgs.push(org.organization.login.clone());
        }
        if orgs.next.is_none() {
            break;
        }
        page += 1;
    }
    Ok(all_orgs)
}

pub async fn list_repos(org: Option<String>) -> Result<Vec<RepoInfo>, Box<dyn std::error::Error>> {
    let client = get_client().await?;
    let mut all_repos = Vec::new();

    match org {
        Some(org_name) => {
            let mut page = 1u8;
            loop {
                let repos = client.orgs(&org_name)
                    .list_repos()
                    .per_page(100)
                    .page(page)
                    .send()
                    .await?;
                if repos.items.is_empty() {
                    break;
                }
                for repo in &repos.items {
                    all_repos.push(RepoInfo {
                        org: org_name.clone(),
                        name: repo.name.clone(),
                        description: repo.description.clone(),
                        language: repo.language.as_ref().map(|l| l.to_string()),
                        stars: repo.stargazers_count.unwrap_or(0) as u32,
                        updated_at: repo.updated_at.map(|d| d.to_rfc3339()).unwrap_or_default(),
                        default_branch: repo.default_branch.clone().unwrap_or_else(|| "main".to_string()),
                        file_count: None,
                    });
                }
                if repos.next.is_none() {
                    break;
                }
                page += 1;
            }
        }
        None => {
            let mut page = 1u8;
            loop {
                let repos = client.current()
                    .list_repos_for_authenticated_user()
                    .per_page(100)
                    .page(page)
                    .send()
                    .await?;
                if repos.items.is_empty() {
                    break;
                }
                for repo in &repos.items {
                    let repo_org = repo.owner.as_ref().map(|o| o.login.clone()).unwrap_or_default();
                    all_repos.push(RepoInfo {
                        org: repo_org,
                        name: repo.name.clone(),
                        description: repo.description.clone(),
                        language: repo.language.as_ref().map(|l| l.to_string()),
                        stars: repo.stargazers_count.unwrap_or(0) as u32,
                        updated_at: repo.updated_at.map(|d| d.to_rfc3339()).unwrap_or_default(),
                        default_branch: repo.default_branch.clone().unwrap_or_else(|| "main".to_string()),
                        file_count: None,
                    });
                }
                if repos.next.is_none() {
                    break;
                }
                page += 1;
            }
        }
    }
    Ok(all_repos)
}
