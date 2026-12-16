import { NS } from "@/lib/redesign/routes";

/**
 * "Blog" / "All guides" in the redesigned header and footer: the redesign's blog hub
 * (app/(new)/new-site/blogs, /new-site/blogs while staged). Its cards open the article
 * pages at their live root URLs (/blogs/<slug>, /diabetic-meal-plans-dubai, ...).
 */
export const BLOG_HUB_HREF = NS.blogs;
